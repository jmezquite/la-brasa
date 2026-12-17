/* global jQuery, bootstrap, LaBrasaData */
(function ($, data) {
  "use strict";

  var reference = new Date(data.referenceDate);
  var state = { period: "day", sales: [], filteredSales: [] };
  var currency = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  var number = new Intl.NumberFormat("es-MX");
  var paymentIcons = { Efectivo: "bi-cash", Tarjeta: "bi-credit-card-2-front", Transferencia: "bi-arrow-left-right" };
  var paymentColors = { Efectivo: "#3e6654", Tarjeta: "#c75b39", Transferencia: "#d3a04e" };

  function escapeHtml(value) {
    return $("<div>").text(value).html();
  }

  function dayKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function addDays(date, amount) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
  }

  function getRange(period) {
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
      { label: "Tickets generados", value: number.format(current.tickets), current: current.tickets, old: previous.tickets, icon: "bi-receipt" },
      { label: "Ticket promedio", value: currency.format(current.average), current: current.average, old: previous.average, icon: "bi-bag-check" },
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
    if (period === "day") {
      keys = [];
      for (var hour = 11; hour <= 20; hour += 1) { keys.push(String(hour).padStart(2, "0") + ":00"); }
    }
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
      return '<tr><td data-label="Ticket"><span class="ticket-id">' + sale.id + '</span></td><td data-label="Fecha y hora">' + formattedDate + '</td><td data-label="Cliente"><span class="customer-name">' + escapeHtml(sale.customer) + '</span><span class="sale-channel">' + sale.channel + '</span></td><td data-label="Productos">' + units + ' unidades</td><td data-label="Pago"><span class="payment-badge"><i class="bi ' + paymentIcons[sale.payment] + '" aria-hidden="true"></i>' + sale.payment + '</span></td><td data-label="Total" class="text-end"><span class="sale-total">' + currency.format(sale.total) + '</span></td><td class="text-end sale-action"><button class="detail-button" type="button" data-sale-id="' + sale.id + '" aria-label="Ver detalle del ticket ' + sale.id + '"><i class="bi bi-chevron-right" aria-hidden="true"></i></button></td></tr>';
    }).join(""));
    $(".table-responsive").toggleClass("d-none", sales.length === 0);
    $("#empty-state").toggleClass("d-none", sales.length !== 0);
    $("#table-count").text(sales.length + " de " + state.sales.length + " ventas · Importes en MXN");
  }

  function showSale(saleId) {
    var sale = data.sales.find(function (entry) { return entry.id === saleId; });
    if (!sale) { return; }
    var date = new Date(sale.at);
    $("#sale-modal-title").text("Ticket " + sale.id);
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
    var rows = [["Ticket", "Fecha", "Hora", "Cliente", "Canal", "Método de pago", "Productos", "Unidades", "Total MXN", "Estado"]];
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
    link.download = "la-brasa-ventas-" + state.period + "-" + dayKey(reference) + ".csv";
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

  $(function () {
    $("#current-date").text(reference.toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }));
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
    renderDashboard();
  });
}(jQuery, LaBrasaData));
