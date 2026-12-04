// ---------- Helper values ----------
const DAY = 86400000;
const today = new Date();

// Returns a date string (YYYY-MM-DD), n days from today
function iso(n) {
  return new Date(today.getTime() + n * DAY).toISOString().slice(0, 10);
}

// ---------- Master data ----------
const products = [
  { id: 1, name: "Tulsi Drops",          unit: "bottle", price: 180, min: 30 },
  { id: 2, name: "Aloe Vera Juice",      unit: "bottle", price: 260, min: 40 },
  { id: 3, name: "Ashwagandha Capsules", unit: "pack",   price: 420, min: 25 },
  { id: 4, name: "Neem Face Wash",       unit: "tube",   price: 150, min: 30 },
  { id: 5, name: "Giloy Powder",         unit: "pack",   price: 210, min: 20 }
];

const suppliers = ["Rajasthan Herbs Co.", "Green Roots Traders", "Ayur Raw Materials"];
const customers = ["Shree Medical Store", "Pratap Ayurveda Clinic", "Wellness Mart", "Online order"];

// ---------- Transaction data (kept in memory) ----------
let stock = [
  { pid: 1, batch: "T-24A", exp: iso(200), qty: 120 },
  { pid: 2, batch: "A-11C", exp: iso(40),  qty: 35 },
  { pid: 3, batch: "W-09B", exp: iso(300), qty: 18 },
  { pid: 4, batch: "N-31D", exp: iso(75),  qty: 90 },
  { pid: 5, batch: "G-02E", exp: iso(25),  qty: 60 }
];
let purchases = [];
let sales = [];
let invNo = 1001;
let purNo = 501;

// ---------- Small utility functions ----------
function $(id) {
  return document.getElementById(id);
}

function getProduct(id) {
  return products.find(p => p.id == id);
}

function inr(n) {
  return "Rs " + Math.round(n).toLocaleString("en-IN");
}

// Days left before a date
function daysLeft(d) {
  return Math.round((new Date(d) - today) / DAY);
}

// Total stock of one product across all batches
function totalStock(pid) {
  return stock
    .filter(s => s.pid == pid)
    .reduce((sum, s) => sum + s.qty, 0);
}

// Coloured expiry chip
function status(s) {
  const d = daysLeft(s.exp);
  if (d < 0) return '<span class="chip bad">Expired</span>';
  if (d <= 30) return '<span class="chip bad">Expires in ' + d + ' days</span>';
  if (d <= 90) return '<span class="chip low">Expires in ' + d + ' days</span>';
  return '<span class="chip ok">OK</span>';
}

// Draws a table from a header list and row list
function drawTable(id, head, rows) {
  let html = "<tr>";
  head.forEach(h => {
    html += "<th>" + h + "</th>";
  });
  html += "</tr>";

  if (rows.length === 0) {
    html += '<tr><td colspan="' + head.length + '">Nothing here yet.</td></tr>';
  } else {
    rows.forEach(r => {
      html += "<tr>";
      r.forEach(c => {
        html += "<td>" + c + "</td>";
      });
      html += "</tr>";
    });
  }
  $(id).innerHTML = html;
}

// Builds <option> tags for a dropdown
function options(list, isProduct) {
  return list.map(x =>
    isProduct
      ? "<option value='" + x.id + "'>" + x.name + "</option>"
      : "<option>" + x + "</option>"
  ).join("");
}

// ---------- Redraw every screen ----------
function render() {
  // Dashboard numbers
  const stockValue = stock.reduce((a, s) => a + s.qty * getProduct(s.pid).price * 0.6, 0);
  const lowCount = products.filter(p => totalStock(p.id) < p.min).length;
  const expCount = stock.filter(s => s.qty > 0 && daysLeft(s.exp) <= 60).length;
  const revenue = sales.reduce((a, s) => a + s.amt, 0);

  const cards = [
    [inr(stockValue), "Stock value (at cost)"],
    [inr(revenue), "Total sales"],
    [lowCount, "Products below minimum"],
    [expCount, "Batches expiring in 60 days"]
  ];
  $("kpis").innerHTML = cards.map(k =>
    '<div class="kpi"><b>' + k[0] + '</b><span>' + k[1] + '</span></div>'
  ).join("");

  // Dashboard alerts
  const alerts = [];
  products.forEach(p => {
    if (totalStock(p.id) < p.min) {
      alerts.push([
        p.name,
        "Low stock",
        totalStock(p.id) + " / min " + p.min,
        '<span class="chip low">Reorder</span>'
      ]);
    }
  });
  stock
    .filter(s => s.qty > 0 && daysLeft(s.exp) <= 60)
    .forEach(s => {
      alerts.push([
        getProduct(s.pid).name,
        "Batch " + s.batch,
        s.qty + " " + getProduct(s.pid).unit,
        status(s)
      ]);
    });
  drawTable("alert", ["Product", "Issue", "Qty", "Status"], alerts);

  // Inventory table (earliest expiry first)
  const byExpiry = (a, b) => (a.exp < b.exp ? -1 : 1);
  drawTable(
    "stk",
    ["Product", "Batch", "Expiry", "Qty", "Price", "Status"],
    stock.filter(s => s.qty > 0).sort(byExpiry).map(s => [
      getProduct(s.pid).name, s.batch, s.exp, s.qty,
      inr(getProduct(s.pid).price), status(s)
    ])
  );

  // Purchase history
  drawTable(
    "phist",
    ["PO no.", "Supplier", "Product", "Batch", "Qty", "Amount"],
    purchases.map(x => [x.no, x.sup, x.prod, x.batch, x.qty, inr(x.amt)])
  );

  // Sales history
  drawTable(
    "shist",
    ["Invoice", "Customer", "Product", "Qty", "Amount"],
    sales.map(x => [x.no, x.cus, x.prod, x.qty, inr(x.amt)])
  );

  // Expiry report
  drawTable(
    "exp",
    ["Product", "Batch", "Expiry", "Qty", "Status"],
    stock.filter(s => s.qty > 0 && daysLeft(s.exp) <= 90).sort(byExpiry).map(s => [
      getProduct(s.pid).name, s.batch, s.exp, s.qty, status(s)
    ])
  );

  // Sales summary (group by product)
  const summary = {};
  sales.forEach(s => {
    if (!summary[s.prod]) summary[s.prod] = { q: 0, a: 0 };
    summary[s.prod].q += s.qty;
    summary[s.prod].a += s.amt;
  });
  drawTable(
    "sumry",
    ["Product", "Qty sold", "Revenue"],
    Object.keys(summary).map(k => [k, summary[k].q, inr(summary[k].a)])
  );
}

// ---------- Fill dropdowns ----------
$("psup").innerHTML = options(suppliers);
$("scus").innerHTML = options(customers);
$("pprod").innerHTML = options(products, true);
$("sprod").innerHTML = options(products, true);
$("pexp").value = iso(365);

// ---------- Purchase form: adds stock ----------
$("pf").onsubmit = function (e) {
  e.preventDefault();

  const p = getProduct($("pprod").value);
  const qty = +$("pqty").value;
  const rate = +$("prate").value;
  const batch = $("pbatch").value;

  stock.push({ pid: p.id, batch: batch, exp: $("pexp").value, qty: qty });
  purchases.unshift({
    no: "PO-" + (purNo++),
    sup: $("psup").value,
    prod: p.name,
    batch: batch,
    qty: qty,
    amt: qty * rate
  });

  $("pmsg").className = "msg";
  $("pmsg").textContent = "Saved. " + qty + " " + p.unit + " of " + p.name + " added to stock.";
  render();
};

// ---------- Sales form: reduces stock using FEFO ----------
$("sf").onsubmit = function (e) {
  e.preventDefault();

  const p = getProduct($("sprod").value);
  const qty = +$("sqty").value;
  const msg = $("smsg");

  // Stop if stock is not enough
  if (totalStock(p.id) < qty) {
    msg.className = "msg err";
    msg.textContent = "Only " + totalStock(p.id) + " in stock. Reduce the quantity or raise a purchase.";
    return;
  }

  // FEFO: take from the batch that expires first
  const used = [];
  let need = qty;
  stock
    .filter(s => s.pid == p.id && s.qty > 0)
    .sort((a, b) => (a.exp < b.exp ? -1 : 1))
    .forEach(s => {
      if (need > 0) {
        const take = Math.min(s.qty, need);
        s.qty -= take;
        need -= take;
        used.push(s.batch + " x " + take);
      }
    });

  // Create the invoice
  const amount = qty * p.price;
  const gst = amount * 0.05;
  const no = "INV-" + (invNo++);
  const customer = $("scus").value;
  sales.unshift({ no: no, cus: customer, prod: p.name, qty: qty, amt: amount });

  msg.className = "msg";
  msg.textContent = "Invoice created. Stock reduced using FEFO (first expiry, first out).";

  $("inv").classList.remove("hide");
  $("inv").innerHTML =
    "<b>" + no + "</b> - " + customer + "<br>" +
    p.name + " x " + qty + " @ " + inr(p.price) + " = " + inr(amount) + "<br>" +
    "GST 5%: " + inr(gst) + " - <b>Total: " + inr(amount + gst) + "</b><br>" +
    "Batches used: " + used.join(", ");
  render();
};

// ---------- Sidebar navigation ----------
const titles = {
  dash: "Dashboard", stock: "Inventory", pur: "Purchase", sal: "Sales", rep: "Reports"
};

$("nav").onclick = function (e) {
  const view = e.target.dataset.v;
  if (!view) return;

  document.querySelectorAll("main section").forEach(sec => {
    sec.classList.toggle("hide", sec.id !== view);
  });
  document.querySelectorAll("nav button").forEach(b => {
    b.classList.toggle("on", b.dataset.v === view);
  });
  $("title").textContent = titles[view];
};

// ---------- First draw ----------
render();
