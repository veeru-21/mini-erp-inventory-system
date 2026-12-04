# Yutika Natural - Mini ERP Inventory System

A browser based mini ERP demo that connects **Purchase, Inventory, Sales and Reports** in one system, with **batch and expiry tracking** for natural products.

**Live demo:** https://veeru-21.github.io/mini-erp-inventory-system/

## What is ERP?

ERP (Enterprise Resource Planning) means all departments of a company, such as purchase, stock and sales, work on one connected system. Data is entered once and updates everywhere.

## Business flow

Purchase -> Inventory -> Sales Order -> Invoice -> Reports

## Features

- **Dashboard:** stock value, total sales, low stock count and expiring batches
- **Inventory:** batch wise stock with expiry date and colour status
- **Purchase:** stock in with supplier, batch number, expiry date and rate
- **Sales:** stock out with automatic invoice and 5% GST
- **Reports:** expiry report (next 90 days) and sales summary by product
- **FEFO logic:** First Expiry, First Out. Stock is deducted from the batch that expires first
- **Alerts:** low stock and near expiry warnings
- **Responsive layout:** works on desktop and mobile

## Tech stack

- HTML
- CSS
- JavaScript (no framework, no library)

## Project structure

```
index.html   - page structure
style.css    - design and layout
script.js    - logic (stock, FEFO, invoice, reports)
```

## How to run

1. Download or clone this repository.
2. Keep all three files in the same folder.
3. Open `index.html` in any browser.

## How to use

1. Go to **Purchase**, fill the form and save. New stock appears in Inventory.
2. Go to **Sales**, choose a customer and product, and create an invoice.
3. Check **Dashboard**
