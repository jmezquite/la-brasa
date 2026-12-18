/* global jQuery, bootstrap, LaBrasaData, LaBrasaCloud */
(function ($, seed, store) {
  "use strict";

  var local = { products: [], sales: [], sequence: 1 };
  var state = { period: "day", sales: [], filteredSales: [], showDemo: false, reference: new Date(), cart: [], role: "admin" };
  var data = { sales: [] };
  var currency = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var number = new Intl.NumberFormat("es-MX");
  var paymentIcons = { Efectivo: "bi-cash", Tarjeta: "bi-credit-card-2-front", Transferencia: "bi-arrow-left-right" };
  var paymentColors = { Efectivo: "#3e6654", Tarjeta: "#c75b39", Transferencia: "#d3a04e" };

  function escapeHtml(value) {
    return $("<div>").text(value).html();
  }

  function dayKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function refreshData() {
    data.sales = local.sales.concat(state.showDemo ? seed.demoSales : []);
    state.reference = new Date();
    $("#demo-banner").toggleClass("d-none", !state.showDemo);
    $("#storage-label").text("Sincronizado con Supabase");
    $(".page-footer span:last-child").text(state.showDemo ? "Versión 0.3 · Ejemplos simulados + datos en Supabase" : "Versión 0.3 · Datos compartidos con Supabase");
  }
  function refreshCloud() {
    return store.load().then(function (result) {
      if (!result) { return false; }
      local = result.data;
      state.role = result.role;
      $(".sidebar-footer > span:not(.avatar)").html(escapeHtml(result.business.name) + "<small>" + (result.role === "admin" ? "Administrador" : "Cajero") + " · Supabase</small>");
      $("#open-products-button").toggle(state.role === "admin");
      refreshData();
      return true;
    });
  }
  function showLogin() { $("#app-shell").addClass("d-none"); $("#auth-screen").removeClass("d-none"); $("#login-password").val(""); }
  function showApp() {
    $("#auth-screen").addClass("d-none"); $("#app-shell").removeClass("d-none");
    refreshData(); renderDashboard();
    $("#current-date").text(state.reference.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }));
  }
  function initializeCloud() {
    return refreshCloud().then(function (found) {
      if (found) { showApp(); return; }
      return store.session().then(function (current) {
        if (!current) { showLogin(); return; }
        return store.bootstrap("La Brasa").then(refreshCloud).then(showApp).catch(function (error) { $("#login-error").text(error.message).removeClass("d-none"); showLogin(); });
      });
    }).catch(function (error) { $("#login-error").text("No se pudo conectar: " + error.message).removeClass("d-none"); showLogin(); });
  }

  function addDays(date, amount) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
  }

  function getRange(period) {
    var reference = state.reference;
    var end = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate(), 23, 59, 59);
    var start;
    if (period === "week") {
      var weekday = (reference.getDay() + 6) % 7;
      start = addDays(reference, -weekday);
    } else if (period === "month") {
      start = new Date(reference.getFullYear(), reference.getMonth(), 1);
    } else {
      start = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate());
    }
    start = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    var duration = end.getTime() - start.getTime() + 1000;
    return { start: start, end: end, previousStart: new Date(start.getTime() - duration), previousEnd: new Date(start.getTime() - 1) };
  }

  function salesBetween(start, end) {
    return data.sales.filter(function (sale) {
      var date = new Date(sale.at);
      return sale.status === "completada" && date >= start && date <= end;
    });
  }

  function summarize(sales) {
    var revenue = sales.reduce(function (sum, sale) { return sum + sale.total; }, 0);
    var units = sales.reduce(function (sum, sale) {
      return sum + sale.items.reduce(function (itemSum, item) { return itemSum + item.quantity; }, 0);
    }, 0);
    return { revenue: revenue, tickets: sales.length, average: sales.length ? revenue / sales.length : 0, units: units };
  }

  function comparison(current, previous) {
    if (previous === 0) { return current === 0 ? { label: "Sin cambio", direction: "flat" } : { label: "Nuevo", direction: "up" }; }
    var change = ((current - previous) / previous) * 100;
    return { label: (change >= 0 ? "+" : "") + change.toFixed(1) + "%", direction: change < 0 ? "down" : "up" };
  }

  function renderMetrics(current, previous) {
    var metrics = [
      { label: "Ventas totales", value: currency.format(current.revenue), current: current.revenue, old: previous.revenue, icon: "bi-graph-up-arrow", featured: true },
      { label: "Ventas registradas", value: number.format(current.tickets), current: current.tickets, old: previous.tickets, icon: "bi-receipt" },
      { label: "Venta promedio", value: currency.format(current.average), current: current.average, old: previous.average, icon: "bi-bag-check" },
      { label: "Unidades vendidas", value: number.format(current.units), current: current.units, old: previous.units, icon: "bi-box-seam" }
    ];
    $("#metrics-grid").html(metrics.map(function (metric) {
      var change = comparison(metric.current, metric.old);
      var icon = change.direction === "down" ? "bi-arrow-down-right" : change.direction === "flat" ? "bi-dash" : "bi-arrow-up-right";
      return '<article class="metric-card' + (metric.featured ? " featured" : "") + '">' +
        '<div class="metric-top"><span class="metric-label">' + metric.label + '</span><span class="metric-icon"><i class="bi ' + metric.icon + '" aria-hidden="true"></i></span></div>' +
        '<div class="metric-value">' + metric.value + '</div>' +
        '<div class="metric-change"><strong class="' + (change.direction === "down" ? "negative" : "") + '"><i class="bi ' + icon + '" aria-hidden="true"></i> ' + change.label + '</strong><span>vs. periodo anterior</span></div></article>';
    }).join(""));
  }

  function formatPeriod(period) {
    var range = getRange(period);
    var reference = state.reference;
    var options = { day: "numeric", month: "long", year: "numeric" };
    if (period === "day") {
      var dayLabel = reference.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
      return dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1);
    }
    return "Del " + range.start.toLocaleDateString("es-MX", { day: "numeric", month: "long" }) + " al " + reference.toLocaleDateString("es-MX", options) + (period === "week" ? " · Semana en curso" : " · Mes en curso");
  }

  function chartData(sales, period) {
    var grouped = {};
    sales.forEach(function (sale) {
      var key = period === "day" ? String(sale.hour).padStart(2, "0") + ":00" : sale.localDate;
      grouped[key] = (grouped[key] || 0) + sale.total;
    });
    var keys = Object.keys(grouped).sort();
    if (period === "day" && keys.length === 0) { keys = [String(state.reference.getHours()).padStart(2, "0") + ":00"]; }
    return keys.map(function (key) {
      var label = key;
      if (period !== "day") {
        var parts = key.split("-");
        label = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])).toLocaleDateString("es-MX", { day: "numeric", month: "short" }).replace(".", "");
      }
      return { key: key, label: label, value: grouped[key] || 0 };
    });
  }


  function renderChart(sales, period) {
    var points = chartData(sales, period);
    var width = 720;
    var height = 230;
    var margin = { top: 18, right: 18, bottom: 32, left: 55 };
    var innerWidth = width - margin.left - margin.right;
    var innerHeight = height - margin.top - margin.bottom;
    var max = Math.max.apply(null, points.map(function (point) { return point.value; }).concat([1]));
    max = Math.ceil(max / 500) * 500;
    var coordinates = points.map(function (point, index) {
      return { x: margin.left + (points.length === 1 ? innerWidth / 2 : index * innerWidth / (points.length - 1)), y: margin.top + innerHeight - point.value / max * innerHeight, data: point };
    });
    var svg = '<svg viewBox="0 0 ' + width + ' ' + height + '" aria-hidden="true">';
    for (var step = 0; step <= 4; step += 1) {
      var y = margin.top + step * innerHeight / 4;
      var value = max * (4 - step) / 4;
      svg += '<line class="chart-grid-line" x1="' + margin.left + '" y1="' + y + '" x2="' + (width - margin.right) + '" y2="' + y + '"></line>';
      svg += '<text class="chart-axis-label" x="' + (margin.left - 10) + '" y="' + (y + 3) + '" text-anchor="end">$' + number.format(value / 1000) + 'k</text>';
    }
    var path = coordinates.map(function (point, index) { return (index ? "L" : "M") + point.x + " " + point.y; }).join(" ");
    var area = path + " L" + coordinates[coordinates.length - 1].x + " " + (margin.top + innerHeight) + " L" + coordinates[0].x + " " + (margin.top + innerHeight) + " Z";
    svg += '<defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c75b39" stop-opacity=".18"></stop><stop offset="100%" stop-color="#c75b39" stop-opacity="0"></stop></linearGradient></defs>';
    svg += '<path d="' + area + '" fill="url(#chart-fill)"></path><path class="chart-line" d="' + path + '"></path>';
    coordinates.forEach(function (point, index) {
      var showLabel = points.length <= 12 || index % Math.ceil(points.length / 8) === 0 || index === points.length - 1;
      if (showLabel) { svg += '<text class="chart-axis-label" x="' + point.x + '" y="' + (height - 5) + '" text-anchor="middle">' + escapeHtml(point.data.label) + '</text>'; }
      var tooltipX = Math.min(Math.max(point.x - 48, margin.left), width - 115);
      var tooltipY = Math.max(point.y - 42, 0);
      svg += '<g class="chart-point-group" tabindex="0" aria-label="' + escapeHtml(point.data.label + ": " + currency.format(point.data.value)) + '">' +
        '<circle class="chart-point" cx="' + point.x + '" cy="' + point.y + '" r="3.5"></circle>' +
        '<g class="chart-tooltip" opacity="0"><rect x="' + tooltipX + '" y="' + tooltipY + '" width="105" height="27"></rect><text x="' + (tooltipX + 52.5) + '" y="' + (tooltipY + 17) + '" text-anchor="middle">' + currency.format(point.data.value) + '</text></g>' +
        '<circle class="chart-point-hit" cx="' + point.x + '" cy="' + point.y + '" r="12"></circle></g>';
    });
    $("#sales-chart").html(svg + "</svg>").attr("aria-label", "Ingresos: " + points.map(function (point) { return point.label + ", " + currency.format(point.value); }).join("; "));
    $("#chart-total").text(currency.format(summarize(sales).revenue));
    $("#chart-title").text(period === "day" ? "Ritmo de ventas" : "Evolución de ventas");
    $("#chart-subtitle").text(period === "day" ? "Ingresos registrados por hora" : "Ingresos registrados por día");
  }

  function renderPayments(sales) {
    var total = summarize(sales).revenue;
    var methods = ["Efectivo", "Tarjeta", "Transferencia"];
    var amounts = methods.map(function (method) {
      return { method: method, value: sales.filter(function (sale) { return sale.payment === method; }).reduce(function (sum, sale) { return sum + sale.total; }, 0) };
    });
    var position = 0;
    var segments = amounts.map(function (entry) {
      var start = position;
      position += total ? entry.value / total * 100 : 0;
      return paymentColors[entry.method] + " " + start + "% " + position + "%";
    });
    $("#payment-donut").css("background", total ? "conic-gradient(" + segments.join(",") + ")" : "#edf0e9").attr("aria-label", amounts.map(function (entry) { return entry.method + ": " + currency.format(entry.value); }).join("; "));
    $("#paid-total").text(currency.format(total));
    $("#payment-legend").html(amounts.map(function (entry) {
      var percent = total ? Math.round(entry.value / total * 100) : 0;
      return '<div class="payment-row"><span class="payment-name"><span class="payment-dot" style="background:' + paymentColors[entry.method] + '"></span>' + entry.method + '</span><strong>' + currency.format(entry.value) + '</strong><span class="payment-percent">' + percent + '%</span></div>';
    }).join(""));
  }


  function renderProducts(sales) {
    var products = {};
    sales.forEach(function (sale) {
      sale.items.forEach(function (item) {
        if (!products[item.productId]) { products[item.productId] = { name: item.name, units: 0, revenue: 0 }; }
        products[item.productId].units += item.quantity;
        products[item.productId].revenue += item.quantity * item.unitPrice;
      });
    });
    var sorted = Object.keys(products).map(function (key) { return products[key]; }).sort(function (a, b) { return b.revenue - a.revenue || b.units - a.units; }).slice(0, 4);
    var maxUnits = sorted.length ? sorted[0].units : 1;
    $("#top-products").html(sorted.map(function (product, index) {
      return '<div class="product-row"><span class="product-rank">0' + (index + 1) + '</span><div class="product-name"><strong>' + escapeHtml(product.name) + '</strong><span>' + product.units + ' unidades</span></div><div class="product-bar"><span style="width:' + (product.units / maxUnits * 100) + '%"></span></div><span class="product-revenue">' + currency.format(product.revenue) + '</span></div>';
    }).join(""));
  }

  function renderPeakHour(sales) {
    var hours = {};
    sales.forEach(function (sale) { hours[sale.hour] = (hours[sale.hour] || 0) + sale.total; });
    var keys = Object.keys(hours).sort(function (a, b) { return hours[b] - hours[a]; });
    if (!keys.length) {
      $("#peak-hour-text").text("Sin actividad");
      $("#peak-hour-detail").text("No hay ventas en este periodo.");
      return;
    }
    var hour = Number(keys[0]);
    $("#peak-hour-text").text(String(hour).padStart(2, "0") + ":00 – " + String((hour + 1) % 24).padStart(2, "0") + ":00 h");
    $("#peak-hour-detail").text(currency.format(hours[keys[0]]) + " en ventas durante esta franja horaria.");
  }

  function normalize(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function filterSales() {
    var query = normalize($("#sale-search").val().trim());
    var payment = $("#payment-filter").val();
    state.filteredSales = state.sales.filter(function (sale) {
      var matchesQuery = !query || normalize(sale.id + " " + sale.customer).indexOf(query) !== -1;
      return matchesQuery && (payment === "all" || sale.payment === payment);
    }).sort(function (a, b) { return new Date(b.at) - new Date(a.at); });
    renderTable();
  }

  function renderTable() {
    var sales = state.filteredSales;
    $("#sales-table-body").html(sales.map(function (sale) {
      var date = new Date(sale.at);
      var formattedDate = date.toLocaleDateString("es-MX", { day: "2-digit", month: "short" }).replace(".", "") + " · " + date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false }) + " h";
      var units = sale.items.reduce(function (sum, item) { return sum + item.quantity; }, 0);
      return '<tr><td data-label="Venta"><span class="ticket-id">' + sale.id + '</span></td><td data-label="Fecha y hora">' + formattedDate + '</td><td data-label="Cliente"><span class="customer-name">' + escapeHtml(sale.customer) + '</span><span class="sale-channel">' + sale.channel + '</span></td><td data-label="Productos">' + units + ' unidades</td><td data-label="Pago"><span class="payment-badge"><i class="bi ' + paymentIcons[sale.payment] + '" aria-hidden="true"></i>' + sale.payment + '</span></td><td data-label="Total" class="text-end"><span class="sale-total">' + currency.format(sale.total) + '</span></td><td class="text-end sale-action"><button class="detail-button" type="button" data-sale-id="' + sale.id + '" aria-label="Ver detalle de la venta ' + sale.id + '"><i class="bi bi-chevron-right" aria-hidden="true"></i></button></td></tr>';
    }).join(""));
    $(".table-responsive").toggleClass("d-none", sales.length === 0);
    $("#empty-state").toggleClass("d-none", sales.length !== 0);
    $("#table-count").text(sales.length + " de " + state.sales.length + " ventas · Importes en MXN");
  }

  function showSale(saleId) {
    var sale = data.sales.find(function (entry) { return entry.id === saleId; });
    if (!sale) { return; }
    var date = new Date(sale.at);
    $("#sale-modal-title").text("Venta " + sale.id);
    $("#sale-modal-body").html('<div class="receipt-meta"><div><span>Fecha y hora</span><strong>' + date.toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" }) + '</strong></div><div><span>Cliente</span><strong>' + escapeHtml(sale.customer) + '</strong></div><div><span>Canal</span><strong>' + sale.channel + '</strong></div><div><span>Método de pago</span><strong>' + sale.payment + '</strong></div></div>' +
      '<ul class="receipt-items">' + sale.items.map(function (item) { return '<li><span>' + item.quantity + ' × ' + escapeHtml(item.name) + '</span><strong>' + currency.format(item.quantity * item.unitPrice) + '</strong></li>'; }).join("") + '</ul>' +
      '<div class="receipt-total"><span>Total cobrado</span><span>' + currency.format(sale.total) + '</span></div>');
    bootstrap.Modal.getOrCreateInstance(document.getElementById("sale-modal")).show();
  }


  function csvCell(value) {
    var text = String(value);
    /* Evita que un valor con prefijo de fórmula se ejecute en una hoja de cálculo. */
    if (/^[=+\-@]/.test(text)) { text = "'" + text; }
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    if (!state.filteredSales.length) {
      $("#export-toast .toast-body span").text("No hay ventas para exportar con los filtros actuales.");
      bootstrap.Toast.getOrCreateInstance(document.getElementById("export-toast")).show();
      return;
    }
    var rows = [["Venta", "Fecha", "Hora", "Referencia", "Canal", "Método de pago", "Productos", "Unidades", "Total MXN", "Estado"]];
    state.filteredSales.forEach(function (sale) {
      var date = new Date(sale.at);
      var description = sale.items.map(function (item) { return item.quantity + " x " + item.name; }).join(" | ");
      var units = sale.items.reduce(function (sum, item) { return sum + item.quantity; }, 0);
      rows.push([sale.id, sale.localDate, date.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false }), sale.customer, sale.channel, sale.payment, description, units, sale.total.toFixed(2), sale.status]);
    });
    var csv = "\uFEFF" + rows.map(function (row) { return row.map(csvCell).join(","); }).join("\r\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "la-brasa-ventas-" + state.period + "-" + dayKey(state.reference) + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    $("#export-toast .toast-body span").text("Reporte CSV descargado correctamente.");
    bootstrap.Toast.getOrCreateInstance(document.getElementById("export-toast")).show();
  }

  function renderDashboard() {
    var range = getRange(state.period);
    state.sales = salesBetween(range.start, range.end);
    var previous = salesBetween(range.previousStart, range.previousEnd);
    renderMetrics(summarize(state.sales), summarize(previous));
    renderChart(state.sales, state.period);
    renderPayments(state.sales);
    renderProducts(state.sales);
    renderPeakHour(state.sales);
    filterSales();
    $("#period-label").text(formatPeriod(state.period));
    $("#transactions-caption").text(formatPeriod(state.period) + " · Ventas completadas");
  }

  function notify(message) {
    $("#export-toast .toast-body span").text(message);
    bootstrap.Toast.getOrCreateInstance(document.getElementById("export-toast")).show();
  }
  function activeProducts() { return local.products.filter(function (product) { return product.active; }); }
  function openSale() {
    if (!activeProducts().length) { notify("Primero agrega o activa un producto en el catálogo."); openProducts(); return; }
    var now = new Date();
    $("#sale-form")[0].reset();
    $("#sale-date").val(dayKey(now));
    $("#sale-time").val(String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0"));
    $("#sale-form-error").addClass("d-none");
    state.cart = [];
    addSaleItem();
    bootstrap.Modal.getOrCreateInstance(document.getElementById("new-sale-modal")).show();
  }
  function addSaleItem() {
    var product = activeProducts()[0];
    if (!product) { return; }
    state.cart.push({ productId: product.id, quantity: 1, unitPrice: product.price });
    renderCart();
  }
  function renderCart() {
    var products = activeProducts();
    $("#sale-items").html(state.cart.map(function (item, index) {
      var options = products.map(function (product) { return '<option value="' + product.id + '"' + (product.id === item.productId ? " selected" : "") + '>' + escapeHtml(product.name) + '</option>'; }).join("");
      return '<div class="sale-item" data-cart-index="' + index + '"><label class="form-field">Producto<select class="form-select cart-product" required>' + options + '</select></label><label class="form-field">Cantidad<input class="form-control cart-quantity" type="number" min="1" max="9999" step="1" value="' + item.quantity + '" required></label><label class="form-field">Precio unitario<div class="input-group"><span class="input-group-text">$</span><input class="form-control cart-price" type="number" min="0.01" max="999999" step="0.01" value="' + item.unitPrice + '" required></div></label><button class="remove-item" type="button" aria-label="Quitar producto"><i class="bi bi-trash3" aria-hidden="true"></i></button></div>';
    }).join(""));
    updateCartTotal();
  }
  function updateCartTotal() {
    var total = Math.round(state.cart.reduce(function (sum, item) { return sum + item.quantity * item.unitPrice; }, 0) * 100) / 100;
    $("#new-sale-total").text(currency.format(total));
  }
  function saveSale(event) {
    event.preventDefault();
    $("#sale-form-error").addClass("d-none");
    try {
      if (!state.cart.length) { throw new Error("Agrega al menos un producto."); }
      var at = new Date($("#sale-date").val() + "T" + $("#sale-time").val() + ":00");
      if (Number.isNaN(at.getTime())) { throw new Error("Indica una fecha y hora válidas."); }
      var items = state.cart.map(function (item) {
        var product = activeProducts().find(function (entry) { return entry.id === item.productId; });
        if (!product) { throw new Error("Uno de los productos ya no está activo."); }
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 9999) { throw new Error("Las cantidades deben ser números enteros positivos."); }
        if (!Number.isFinite(item.unitPrice) || item.unitPrice <= 0 || item.unitPrice > 999999) { throw new Error("Revisa los precios unitarios."); }
        return { productId: product.id, name: product.name, quantity: item.quantity, unitPrice: Math.round(item.unitPrice * 100) / 100 };
      });
      $("#save-sale-button").prop("disabled", true).text("Guardando…");
      store.addSale({ at: at.toISOString(), customer: $("#sale-customer").val().trim(), payment: $("#sale-payment").val(), items: items }).then(function (sale) {
        state.showDemo = false;
        return refreshCloud().then(function () {
          renderDashboard();
          bootstrap.Modal.getOrCreateInstance(document.getElementById("new-sale-modal")).hide();
          notify("Venta " + sale.id + " guardada por " + currency.format(sale.total) + ".");
        });
      }).catch(function (error) { $("#sale-form-error").text(error.message).removeClass("d-none"); }).finally(function () { $("#save-sale-button").prop("disabled", false).text("Guardar venta"); });
    } catch (error) { $("#sale-form-error").text(error.message).removeClass("d-none"); }
  }

  function resetProductForm() {
    $("#product-form")[0].reset();
    $("#product-id").val("");
    $("#save-product-button").text("Agregar producto");
    $("#cancel-product-edit").addClass("d-none");
    $("#product-form-error").addClass("d-none");
  }
  function openProducts() { if (state.role !== "admin") { notify("Solo un administrador puede modificar el catálogo."); return; } resetProductForm(); renderCatalog(); bootstrap.Modal.getOrCreateInstance(document.getElementById("products-modal")).show(); }
  function renderCatalog() {
    $("#catalog-list").html(local.products.length ? local.products.map(function (product) {
      return '<div class="catalog-row"><div class="catalog-name">' + escapeHtml(product.name) + '<small>' + (product.active ? "Disponible para vender" : "No disponible para nuevas ventas") + '</small></div><span class="catalog-price">' + currency.format(product.price) + '</span><button class="catalog-status' + (product.active ? "" : " inactive") + '" type="button" data-toggle-product="' + product.id + '">' + (product.active ? "Activo" : "Inactivo") + '</button><button class="detail-button" type="button" data-edit-product="' + product.id + '" aria-label="Editar ' + escapeHtml(product.name) + '"><i class="bi bi-pencil" aria-hidden="true"></i></button></div>';
    }).join("") : '<div class="catalog-empty"><i class="bi bi-basket" aria-hidden="true"></i><p>Aún no hay productos. Agrega el primero con el formulario superior.</p></div>');
  }
  function saveProduct(event) {
    event.preventDefault();
    try {
      var name = $("#product-name").val().trim();
      var price = Number($("#product-price").val());
      var id = $("#product-id").val();
      if (!name) { throw new Error("Escribe el nombre del producto."); }
      if (!Number.isFinite(price) || price <= 0 || price > 999999) { throw new Error("Indica un precio mayor que cero."); }
      if (local.products.some(function (product) { return product.id !== id && normalize(product.name).replace(/\s+/g, " ").trim() === normalize(name).replace(/\s+/g, " ").trim(); })) { throw new Error("Ya existe un producto con ese nombre."); }
      var operation;
      if (id) {
        var current = local.products.find(function (product) { return product.id === id; });
        operation = store.updateProduct(id, { name: name, price: Math.round(price * 100) / 100, active: current.active });
      } else { operation = store.addProduct({ name: name, price: Math.round(price * 100) / 100 }); }
      $("#save-product-button").prop("disabled", true);
      operation.then(function () { return refreshCloud(); }).then(function () {
        resetProductForm(); renderCatalog();
        notify(id ? "Producto y precio actualizados. Las ventas anteriores no cambiaron." : "Producto agregado al catálogo.");
      }).catch(function (error) { $("#product-form-error").text(error.message).removeClass("d-none"); }).finally(function () { $("#save-product-button").prop("disabled", false); });
    } catch (error) { $("#product-form-error").text(error.message).removeClass("d-none"); }
  }
  function downloadJson(content, filename) {
    var url = URL.createObjectURL(new Blob([content], { type: "application/json;charset=utf-8" }));
    var link = document.createElement("a"); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function openData() {
    $("#data-counts").text(local.products.length + " productos · " + local.sales.length + " ventas propias guardadas");
    $("#toggle-demo-button").text(state.showDemo ? "Ocultar datos de ejemplo" : "Mostrar datos de ejemplo");
    bootstrap.Modal.getOrCreateInstance(document.getElementById("data-modal")).show();
  }
  function toggleDemo() {
    state.showDemo = !state.showDemo;
    refreshData(); renderDashboard();
    $("#current-date").text(state.reference.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }));
    if ($("#data-modal").hasClass("show")) { $("#toggle-demo-button").text(state.showDemo ? "Ocultar datos de ejemplo" : "Mostrar datos de ejemplo"); }
  }
  function restoreBackup(event) {
    var file = event.target.files[0];
    if (!file) { return; }
    state.restoreFile = file;
    $("#restore-file-name").text("Archivo: " + file.name);
    $("#restore-error").addClass("d-none");
    event.target.value = "";
    bootstrap.Modal.getOrCreateInstance(document.getElementById("restore-modal")).show();
  }
  function confirmRestore() {
    if (!state.restoreFile) { return; }
    var reader = new FileReader();
    reader.onload = function () {
      try {
        store.replaceAll(JSON.parse(reader.result));
        state.showDemo = false; refreshData(); renderDashboard();
        $("#current-date").text(state.reference.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }));
        state.restoreFile = null;
        window.setTimeout(function () {
          bootstrap.Modal.getOrCreateInstance(document.getElementById("restore-modal")).hide();
          notify("Respaldo restaurado correctamente.");
        }, 50);
      } catch (error) { $("#restore-error").text(error.message).removeClass("d-none"); }
    };
    reader.onerror = function () { $("#restore-error").text("No se pudo leer el archivo seleccionado.").removeClass("d-none"); };
    reader.readAsText(state.restoreFile);
  }

  $(function () {
    refreshData();
    $("#login-form").on("submit", function (event) {
      event.preventDefault();
      $("#login-error").addClass("d-none");
      $("#login-button").prop("disabled", true).text("Entrando…");
      store.signIn($("#login-email").val().trim(), $("#login-password").val()).then(initializeCloud).catch(function (error) { $("#login-error").text("No se pudo iniciar sesión: " + error.message).removeClass("d-none"); }).finally(function () { $("#login-button").prop("disabled", false).text("Entrar a mi negocio"); });
    });
    $("#logout-button").on("click", function () { store.signOut().then(function () { local = { products: [], sales: [], sequence: 1 }; showLogin(); }).catch(function (error) { notify(error.message); }); });
    $(".period-tabs .btn").on("click", function () {
      state.period = $(this).data("period");
      $(".period-tabs .btn").removeClass("active").attr("aria-pressed", "false");
      $(this).addClass("active").attr("aria-pressed", "true");
      renderDashboard();
    });
    $("#sale-search").on("input", filterSales);
    $("#payment-filter").on("change", filterSales);
    $("#clear-filters").on("click", function () {
      $("#sale-search").val("");
      $("#payment-filter").val("all");
      filterSales();
      $("#sale-search").trigger("focus");
    });
    $("#sales-table-body").on("click", ".detail-button", function () { showSale($(this).data("sale-id")); });
    $("#sales-chart").on("mouseenter focusin", ".chart-point-group", function () { $(this).find(".chart-tooltip").attr("opacity", "1"); });
    $("#sales-chart").on("mouseleave focusout", ".chart-point-group", function () { $(this).find(".chart-tooltip").attr("opacity", "0"); });
    $("#export-button").on("click", exportCsv);
    $("#new-sale-button, #open-sale-button").on("click", openSale);
    $("#open-products-button").on("click", openProducts);
    $("#open-data-button").on("click", openData);
    $("#add-sale-item").on("click", addSaleItem);
    $("#sale-items").on("change", ".cart-product", function () {
      var index = $(this).closest(".sale-item").data("cart-index");
      var product = activeProducts().find(function (entry) { return entry.id === $(this).val(); }.bind(this));
      state.cart[index].productId = product.id;
      state.cart[index].unitPrice = product.price;
      renderCart();
    });
    $("#sale-items").on("input", ".cart-quantity, .cart-price", function () {
      var index = $(this).closest(".sale-item").data("cart-index");
      if ($(this).hasClass("cart-quantity")) { state.cart[index].quantity = Number($(this).val()); } else { state.cart[index].unitPrice = Number($(this).val()); }
      updateCartTotal();
    });
    $("#sale-items").on("click", ".remove-item", function () { state.cart.splice($(this).closest(".sale-item").data("cart-index"), 1); renderCart(); });
    $("#sale-form").on("submit", saveSale);
    $("#product-form").on("submit", saveProduct);
    $("#cancel-product-edit").on("click", resetProductForm);
    $("#catalog-list").on("click", "[data-edit-product]", function () {
      var product = local.products.find(function (entry) { return entry.id === $(this).data("edit-product"); }.bind(this));
      $("#product-id").val(product.id); $("#product-name").val(product.name); $("#product-price").val(product.price);
      $("#save-product-button").text("Guardar cambios"); $("#cancel-product-edit").removeClass("d-none"); $("#product-name").trigger("focus");
    });
    $("#catalog-list").on("click", "[data-toggle-product]", function () {
      var product = local.products.find(function (entry) { return entry.id === $(this).data("toggle-product"); }.bind(this));
      store.updateProduct(product.id, { name: product.name, price: product.price, active: !product.active }).then(refreshCloud).then(function () { renderCatalog(); notify(product.active ? "Producto activado." : "Producto desactivado; su historial se conserva."); }).catch(function (error) { notify(error.message); });
    });
    $("#hide-demo-button").on("click", toggleDemo);
    $("#toggle-demo-button").on("click", toggleDemo);
    $("#backup-button").on("click", function () { downloadJson(JSON.stringify(local, null, 2), "la-brasa-respaldo-" + dayKey(new Date()) + ".json"); notify("Respaldo descargado. Guárdalo en un lugar seguro."); });
    $("#restore-input").on("change", restoreBackup);
    $("#choose-backup-button").on("click", function () { notify("La restauración masiva estará disponible en una próxima etapa."); });
    $("#confirm-restore-button").on("click", confirmRestore);
    $(".modal").on("hidden.bs.modal", function () {
      if (!$(".modal.show").length) {
        $(".modal-backdrop").remove();
        $("body").removeClass("modal-open").css({ overflow: "", paddingRight: "" });
      }
    });
    initializeCloud();
  });
}(jQuery, LaBrasaData, LaBrasaCloud));
