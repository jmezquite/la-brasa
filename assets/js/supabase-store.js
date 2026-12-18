/* Cliente Supabase para navegador. Requiere Auth y las migraciones del proyecto. */
window.LaBrasaCloud = (function () {
  "use strict";
  var client = window.supabase.createClient(window.LaBrasaConfig.supabaseUrl, window.LaBrasaConfig.supabasePublishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  var businessId = null;
  var memory = null;

  function raise(result) { if (result.error) { throw new Error(result.error.message); } return result.data; }
  function signIn(email, password) {
    return client.auth.signInWithPassword({ email: email, password: password }).then(raise);
  }
  function signOut() { return client.auth.signOut().then(raise); }
  function session() { return client.auth.getSession().then(function (result) { return result.data.session; }); }
  function mapProduct(product) {
    return { id: product.id, name: product.name, price: Number(product.price), active: product.active, createdAt: product.created_at, updatedAt: product.updated_at };
  }
  function mapSale(sale) {
    var date = new Date(sale.sold_at);
    return { id: "V-" + String(sale.sale_number).padStart(4, "0"), uuid: sale.id, at: sale.sold_at, localDate: date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0"), hour: date.getHours(), customer: sale.customer, channel: "Mostrador", payment: sale.payment_method, status: sale.status, total: Number(sale.total), source: "registrada", items: sale.sale_items.map(function (item) { return { productId: item.product_id, name: item.product_name, quantity: item.quantity, unitPrice: Number(item.unit_price) }; }) };
  }
  function load() {
    return session().then(function (current) {
      if (!current) { memory = null; businessId = null; return null; }
      return client.from("business_members").select("business_id,role,businesses(name)").eq("user_id", current.user.id).limit(1).maybeSingle().then(raise);
    }).then(function (membership) {
      if (membership === null) { return null; }
      businessId = membership.business_id;
      return Promise.all([
        client.from("products").select("*").eq("business_id", businessId).order("name").then(raise),
        client.from("sales").select("*,sale_items(*)").eq("business_id", businessId).order("sold_at", { ascending: false }).limit(1000).then(raise)
      ]).then(function (results) {
        var max = results[1].reduce(function (value, sale) { return Math.max(value, sale.sale_number + 1); }, 1);
        memory = { version: 2, products: results[0].map(mapProduct), sales: results[1].map(mapSale), sequence: max };
        return { data: memory, business: membership.businesses, role: membership.role };
      });
    });
  }
  function addProduct(input) {
    return client.from("products").insert({ business_id: businessId, name: input.name.trim(), price: input.price, active: true }).select().single().then(raise).then(mapProduct);
  }
  function updateProduct(id, input) {
    return client.from("products").update({ name: input.name.trim(), price: input.price, active: input.active, updated_at: new Date().toISOString() }).eq("id", id).eq("business_id", businessId).select().single().then(raise).then(mapProduct);
  }
  function addSale(input) {
    return client.rpc("register_sale", { p_business_id: businessId, p_sold_at: input.at, p_customer: input.customer, p_payment_method: input.payment, p_items: input.items }).then(raise).then(function (id) {
      return client.from("sales").select("*,sale_items(*)").eq("id", id).single().then(raise).then(mapSale);
    });
  }
  function bootstrap(name) { return client.rpc("bootstrap_business", { p_name: name }).then(raise); }
  return { signIn: signIn, signOut: signOut, session: session, load: load, addProduct: addProduct, updateProduct: updateProduct, addSale: addSale, bootstrap: bootstrap, onAuthChange: client.auth.onAuthStateChange.bind(client.auth) };
}());
