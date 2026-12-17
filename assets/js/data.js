/* Datos ficticios. En una versión futura este módulo puede sustituirse por una API. */
window.LaBrasaData = (function () {
  "use strict";

  var products = {
    whole: { name: "Pollo entero", price: 220 },
    half: { name: "Medio pollo", price: 125 },
    quarter: { name: "Cuarto de pollo", price: 75 },
    fries: { name: "Papas a la francesa", price: 45 },
    rice: { name: "Arroz", price: 30 },
    salad: { name: "Ensalada", price: 35 },
    tortillas: { name: "Tortillas", price: 20 },
    salsa: { name: "Salsa", price: 15 },
    soda: { name: "Refresco", price: 28 }
  };
  var customers = ["Mostrador", "María González", "Juan Pérez", "Ana Martínez", "Carlos Ramírez", "Lucía Hernández", "Familia Torres", "Mostrador", "Sofía Flores", "Diego Morales", "Mostrador", "Elena Castro"];
  var payments = ["Efectivo", "Tarjeta", "Efectivo", "Transferencia", "Tarjeta", "Efectivo"];
  var channels = ["Para llevar", "Mostrador", "Para llevar", "Domicilio", "Mostrador", "Para llevar"];
  var recipes = [
    [["whole", 1], ["tortillas", 1], ["salsa", 1]],
    [["half", 1], ["fries", 1], ["soda", 1]],
    [["whole", 2], ["tortillas", 2], ["salsa", 2]],
    [["quarter", 2], ["rice", 1], ["soda", 2]],
    [["whole", 1], ["fries", 1], ["salad", 1]],
    [["half", 2], ["tortillas", 1], ["soda", 2]],
    [["whole", 1], ["rice", 2], ["tortillas", 1]],
    [["quarter", 1], ["fries", 1], ["soda", 1]],
    [["whole", 2], ["fries", 2], ["soda", 2]],
    [["half", 1], ["salad", 1], ["tortillas", 1]],
    [["whole", 1], ["salsa", 2], ["tortillas", 1]],
    [["quarter", 3], ["rice", 2], ["soda", 2]]
  ];
  var sales = [];
  var ticket = 1001;

  function dateKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function addDay(date, count, dayIndex) {
    for (var index = 0; index < count; index += 1) {
      var recipe = recipes[(index + dayIndex * 3) % recipes.length];
      var items = recipe.map(function (entry) {
        return { productId: entry[0], name: products[entry[0]].name, quantity: entry[1], unitPrice: products[entry[0]].price };
      });
      var total = items.reduce(function (sum, item) { return sum + item.quantity * item.unitPrice; }, 0);
      var hour = 11 + ((index * 2 + dayIndex) % 9);
      var minute = (index * 13 + dayIndex * 7) % 60;
      var at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute);
      sales.push({
        id: "LB-" + ticket,
        at: at.toISOString(),
        localDate: dateKey(at),
        hour: hour,
        customer: customers[(index + dayIndex) % customers.length],
        channel: channels[(index + dayIndex) % channels.length],
        payment: payments[(index + dayIndex * 2) % payments.length],
        status: "completada",
        items: items,
        total: total
      });
      ticket += 1;
    }
  }

  var reference = new Date(2026, 11, 17, 20, 0);
  /* 42 días permiten comparar el mes transcurrido con el periodo anterior. */
  for (var offset = 41; offset >= 0; offset -= 1) {
    var date = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate() - offset);
    var weekday = date.getDay();
    var count = 7 + ((date.getDate() * 3 + weekday) % 5);
    if (weekday === 0 || weekday === 6) { count += 2; }
    addDay(date, count, 41 - offset);
  }

  return { demoReferenceDate: reference.toISOString(), demoProducts: products, demoSales: sales };
}());
