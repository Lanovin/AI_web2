import type { FormContext } from '../form';
import { settings, productById, orderSave, orderDeductStock, nextOrderNumber, hasStockLimit, stockOf, type Order } from '../store';
import { isEmail, plural, randomHex, nowIso, ymd } from '../helpers';
import { cartItems, cartAdd, cartSet, cartClear } from '../cart';
import { dispatchInfo, shippingCost } from '../shipping';
import { stripeEnabled, stripeCreateCheckout } from '../stripe';
import { sendMail, mailLayout, mailContact, mailStay, sendOrderEmails } from '../mail';

/* ---------- Kontakt a ubytování ---------- */

/** Kontaktní formulář → e-mail vinařství (Resend) */
export async function contactSubmit(c: FormContext) {
  c.csrfCheck();
  if (c.post('website') !== '') c.redirect('/kontakt'); // honeypot pro roboty

  const name = c.post('name'); const email = c.post('email'); const message = c.post('message');
  if (name === '' || !isEmail(email) || [...message].length < 5) {
    c.flash('error', 'Vyplňte prosím jméno, platný e-mail a zprávu.');
    c.updateSession((s) => { s.old = { name, email, message }; });
    c.redirect('/kontakt#formular');
  }

  const html = mailLayout('Zpráva z webu', mailContact(name, email, message));
  const ok = await sendMail(settings().email, 'Zpráva z webu od ' + name, html, email);
  c.flash(ok ? 'success' : 'error', ok
    ? 'Děkujeme, zpráva je odeslaná. Ozveme se co nejdřív.'
    : 'Zprávu se nepodařilo odeslat. Zkuste to prosím znovu nebo nám zavolejte.');
  c.updateSession((s) => { delete s.old; });
  c.redirect('/kontakt#formular');
}

/** Poptávka ubytování → e-mail vinařství */
export async function staySubmit(c: FormContext) {
  c.csrfCheck();
  if (c.post('website') !== '') c.redirect('/ubytovani');

  const name = c.post('name'); const email = c.post('email'); const phone = c.post('phone');
  const from = c.post('date_from'); const to = c.post('date_to'); const guests = c.postInt('guests', 2); const note = c.post('message');
  if (name === '' || !isEmail(email) || from === '') {
    c.flash('error', 'Vyplňte prosím jméno, e-mail a termín.');
    c.updateSession((s) => { s.old = { name, email, phone, from, to, guests, note }; });
    c.redirect('/ubytovani#rezervace');
  }

  const html = mailLayout('Poptávka ubytování', mailStay({ name, email, phone, from, to, guests, note }));
  const ok = await sendMail(settings().email, 'Poptávka ubytování – ' + name + ' (' + from + ')', html, email);
  c.flash(ok ? 'success' : 'error', ok
    ? 'Děkujeme za poptávku. Ozveme se s potvrzením termínu.'
    : 'Poptávku se nepodařilo odeslat. Zavolejte nám prosím.');
  c.updateSession((s) => { delete s.old; });
  c.redirect('/ubytovani#rezervace');
}

/* ---------- Košík ---------- */

export async function cartAddAction(c: FormContext) {
  c.csrfCheck();
  const id = c.post('product_id');
  const qty = Math.max(1, Math.min(60, c.postInt('qty', 1)));
  const product = productById(id, true);
  if (product && cartAdd(c.sid, id, qty)) {
    c.flash('success', `${product.name} ${product.year} je v košíku (${qty} ${plural(qty, 'láhev', 'láhve', 'lahví')}).`);
  } else {
    c.flash('error', 'Toto víno momentálně není skladem.');
  }
  const back = c.post('back', '/vina');
  c.redirect(back.startsWith('/') && !back.startsWith('//') ? back : '/vina');
}

export async function cartUpdateAction(c: FormContext) {
  c.csrfCheck();
  if (c.post('remove') !== '') {
    cartSet(c.sid, c.post('remove'), 0);
    c.redirect('/kosik');
  }
  for (const [id, qty] of Object.entries(c.map('qty'))) {
    cartSet(c.sid, id, Math.max(0, Math.min(60, Math.trunc(Number(qty)) || 0)));
  }
  c.redirect('/kosik');
}

/* ---------- Pokladna ---------- */

export async function checkoutSubmit(c: FormContext) {
  c.csrfCheck();
  const items = cartItems(c.sid);
  if (items.length === 0) c.redirect('/kosik');
  const s = settings();

  const data = {
    name: c.post('name'),
    email: c.post('email'),
    phone: c.post('phone'),
    street: c.post('street'),
    city: c.post('city'),
    zip: c.post('zip'),
    note: c.post('note'),
    shipping_method: c.post('shipping_method', 'delivery'),
    payment_method: c.post('payment_method', 'card'),
  };
  c.updateSession((sess) => { sess.checkout = { ...data }; });

  const errors: string[] = [];
  if (data.name === '') errors.push('jméno');
  if (!isEmail(data.email)) errors.push('platný e-mail');
  if (data.phone === '') errors.push('telefon');
  if (data.shipping_method === 'delivery' && (data.street === '' || data.city === '' || data.zip === '')) {
    errors.push('doručovací adresu');
  }
  if (!c.has('age')) errors.push('potvrzení věku 18+');
  if (!c.has('terms')) errors.push('souhlas s podmínkami');
  if (data.shipping_method === 'pickup' && !s.pickup_enabled) data.shipping_method = 'delivery';
  if (data.payment_method === 'card' && !stripeEnabled()) data.payment_method = 'transfer';
  if (data.payment_method === 'transfer' && !s.payment_transfer) errors.push('způsob platby');

  if (errors.length) {
    c.flash('error', 'Doplňte prosím: ' + errors.join(', ') + '.');
    c.redirect('/pokladna#formular');
  }

  // Kontrola skladu
  for (const item of items) {
    const p = item.product;
    if (hasStockLimit(p) && item.qty > stockOf(p)) {
      c.flash('error', `${p.name} ${p.year}: skladem už jen ${stockOf(p)} ks. Upravte prosím množství.`);
      c.redirect('/kosik');
    }
  }

  const subtotal = items.reduce((n, i) => n + i.total, 0);
  const shipping = shippingCost(subtotal, data.shipping_method);
  const dispatch = dispatchInfo();

  let order: Order = {
    id: randomHex(8),
    number: nextOrderNumber(),
    created_at: nowIso(),
    status: 'pending',
    customer: {
      name: data.name, email: data.email, phone: data.phone,
      street: data.street, city: data.city, zip: data.zip,
    },
    note: data.note,
    shipping_method: data.shipping_method,
    payment_method: data.payment_method,
    items: items.map((i) => ({
      product_id: i.product.id,
      name: i.product.name,
      year: i.product.year,
      price: Math.trunc(Number(i.product.price)),
      qty: i.qty,
      total: i.total,
    })),
    subtotal,
    shipping,
    total: subtotal + shipping,
    dispatch_date: ymd(dispatch.dispatch),
    delivery_from: ymd(dispatch.delivery_from),
    delivery_to: ymd(dispatch.delivery_to),
    admin_note: '',
  };

  if (data.payment_method === 'card') {
    orderSave(order);
    const url = await stripeCreateCheckout(order);
    if (!url) {
      c.flash('error', 'Platební bránu se nepodařilo spustit. Zkuste to znovu, nebo zvolte platbu převodem.');
      c.redirect('/pokladna#formular');
    }
    order.stripe_session_url = url;
    orderSave(order);
    c.redirect(url);
  }

  // Bankovní převod: objednávka čeká na platbu, sklad rezervujeme hned
  order = orderDeductStock(order);
  orderSave(order);
  await sendOrderEmails(order);
  order.emails_sent = true;
  orderSave(order);

  cartClear(c.sid);
  c.updateSession((sess) => { delete sess.checkout; sess.last_order = order.id; });
  c.redirect('/objednavka/dekujeme?o=' + order.id);
}
