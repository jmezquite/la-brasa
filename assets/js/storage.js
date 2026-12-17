/* Persistencia local deliberadamente aislada para poder sustituirla por una API. */
window.LaBrasaStore = (function () {
  "use strict";
  var KEY = "la-brasa:v2";
  var memory = null;
  var available = true;

  function blank() { return { version: 2, products: [], sales: [], sequence: 1 }; }
  function isProduct(product) {
    return product && typeof product.id === "string" && typeof product.name === "string" && Number.isFinite(product.price) && product.price >= 0 && typeof product.active === "boolean";
  }
  function isSale(sale) {
    return sale && typeof sale.id === "string" && typeof sale.at === "string" && !Number.isNaN(new Date(sale.at).getTime()) && Number.isFinite(sale.total) && sale.total >= 0 && Array.isArray(sale.items) && sale.items.length > 0 && sale.items.every(function (item) {
      return typeof item.productId === "string" && typeof item.name === "string" && Number.isInteger(item.quantity) && item.quantity > 0 && Number.isFinite(item.unitPrice) && item.unitPrice >= 0;
    });
  }
  function validate(value) {
    if (!value || value.version !== 2 || !Array.isArray(value.products) || !Array.isArray(value.sales) || !Number.isInteger(value.sequence) || value.sequence < 1) { throw new Error("El respaldo no tiene un formato compatible."); }
    if (!value.products.every(isProduct) || !value.sales.every(isSale)) { throw new Error("El respaldo contiene productos o ventas inválidos."); }
    if (new Set(value.products.map(function (p) { return p.id; })).size !== value.products.length || new Set(value.sales.map(function (s) { return s.id; })).size !== value.sales.length) { throw new Error("El respaldo contiene identificadores duplicados."); }
    value.sales.forEach(function (sale) {
      var total = Math.round(sale.items.reduce(function (sum, item) { return sum + item.quantity * item.unitPrice; }, 0) * 100) / 100;
      if (Math.abs(total - sale.total) > 0.001) { throw new Error("El total de una venta no coincide con sus productos."); }
      if (!sale.items.every(function (item) { return value.products.some(function (product) { return product.id === item.productId; }); })) { throw new Error("Una venta hace referencia a un producto inexistente."); }
      if (!/^V-\d{4,}$/.test(sale.id)) { throw new Error("El folio de una venta no es válido."); }
    });
    return value;
  }
  function load() {
    if (memory) { return memory; }
    try {
      var raw = window.localStorage.getItem(KEY);
      memory = raw ? validate(JSON.parse(raw)) : blank();
    } catch (error) {
      console.warn("No se pudo leer el almacenamiento local.", error);
      memory = blank();
      available = false;
    }
    return memory;
  }
  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(memory));
      available = true;
      return true;
    } catch (error) {
      console.warn("No se pudo guardar localmente.", error);
      available = false;
      return false;
    }
  }
  function addProduct(input) {
    var product = { id: "product-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), name: input.name.trim(), price: input.price, active: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    memory.products.push(product);
    save();
    return product;
  }
  function updateProduct(id, input) {
    var product = memory.products.find(function (entry) { return entry.id === id; });
    if (!product) { throw new Error("No se encontró el producto."); }
    product.name = input.name.trim();
    product.price = input.price;
    product.active = input.active;
    product.updatedAt = new Date().toISOString();
    save();
    return product;
  }
  function addSale(input) {
    var id = "V-" + String(memory.sequence).padStart(4, "0");
    var at = new Date(input.at);
    var sale = { id: id, at: at.toISOString(), localDate: at.getFullYear() + "-" + String(at.getMonth() + 1).padStart(2, "0") + "-" + String(at.getDate()).padStart(2, "0"), hour: at.getHours(), customer: input.customer || "Venta de mostrador", channel: "Mostrador", payment: input.payment, status: "completada", items: input.items, total: Math.round(input.items.reduce(function (sum, item) { return sum + item.quantity * item.unitPrice; }, 0) * 100) / 100, source: "registrada" };
    memory.sales.push(sale);
    memory.sequence += 1;
    save();
    return sale;
  }
  function replaceAll(value) {
    memory = validate(JSON.parse(JSON.stringify(value)));
    var requiredSequence = memory.sales.reduce(function (max, sale) { return Math.max(max, Number(sale.id.slice(2)) + 1); }, 1);
    if (memory.sequence < requiredSequence) { throw new Error("El consecutivo del respaldo no es válido."); }
    if (!save()) { throw new Error("No se pudo guardar el respaldo en este navegador."); }
    return memory;
  }
  return { load: load, save: save, addProduct: addProduct, updateProduct: updateProduct, addSale: addSale, replaceAll: replaceAll, isAvailable: function () { return available; }, key: KEY };
}());
