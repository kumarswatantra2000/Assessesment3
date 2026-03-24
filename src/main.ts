
import $ from 'jquery';
import { initAuth, isAuthenticated } from './auth';
import type { User } from './auth';
import { fetchVendors, fetchProducts, fetchPurchaseOrders, createPurchaseOrder } from './api';
import type { Vendor, Product, PurchaseOrder, PurchaseOrderItem } from './api';

let vendors: Vendor[] = [];
let products: Product[] = [];

async function loadDashboard() {
  try {
    const pos = await fetchPurchaseOrders();
    const $body = $('#po-list-body');
    $body.empty();

    if (pos.length === 0) {
      $body.append(`
        <tr>
          <td colspan="6" class="text-center py-5 text-muted">
            <i class="fas fa-inbox fa-3x mb-3 d-block"></i>
            No purchase orders found.
          </td>
        </tr>
      `);
      return;
    }

    pos.forEach(po => {
      const statusClass = po.status.toLowerCase();
      $body.append(`
        <tr>
          <td class="ps-4 fw-bold text-primary">${po.reference_no}</td>
          <td>
            <div class="d-flex align-items-center">
              <div class="avatar-sm bg-light rounded-circle me-2 d-flex align-items-center justify-content-center" style="width:32px; height:32px">
                <i class="fas fa-building text-muted small"></i>
              </div>
              ${po.vendor.name}
            </div>
          </td>
          <td>${new Date(po.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
          <td class="fw-bold">$${po.total_amount.toFixed(2)}</td>
          <td><span class="badge badge-${statusClass}">${po.status}</span></td>
          <td class="text-center pe-4">
            <button class="btn btn-outline-secondary btn-sm" onclick="alert('Viewing Details for ${po.reference_no}')">
              <i class="fas fa-eye"></i>
            </button>
          </td>
        </tr>
      `);
    });
  } catch (error) {
    console.error('Error loading dashboard:', error);
    alert('Failed to load purchase orders. Please try logging in again.');
  }
}

async function loadFormData() {
  try {
    vendors = await fetchVendors();
    products = await fetchProducts();

    const $vendorSelect = $('#vendor-select');
    $vendorSelect.empty().append('<option value="">Select a Vendor</option>');
    vendors.forEach(v => {
      $vendorSelect.append(`<option value="${v.id}">${v.name}</option>`);
    });

    // Reset product rows
    $('#product-rows').empty();
    addProductRow();
  } catch (error) {
    console.error('Error loading form data:', error);
    alert('Failed to load vendors or products');
  }
}

function addProductRow() {
  const rowId = `row-${Date.now()}`;
  const $row = $(`
    <div class="card mb-3 product-row shadow-none border-light bg-light bg-opacity-50" id="${rowId}">
      <div class="card-body p-3">
        <div class="row align-items-center">
          <div class="col-md-4">
            <label class="form-label small text-muted">Product</label>
            <div class="input-group">
              <span class="input-group-text"><i class="fas fa-tag"></i></span>
              <select class="form-select product-select" required>
                <option value="">Select a Product</option>
                ${products.map(p => `<option value="${p.id}" data-price="${p.unit_price}">${p.name} ($${p.unit_price})</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted">Quantity</label>
            <input type="number" class="form-control product-quantity" min="1" value="1" required>
          </div>
          <div class="col-md-2">
            <label class="form-label small text-muted">Price</label>
            <div class="input-group">
              <span class="input-group-text">$</span>
              <input type="number" class="form-control product-price" readonly>
            </div>
          </div>
          <div class="col-md-4 d-flex align-items-end justify-content-end">
            <button type="button" class="btn btn-info btn-sm me-2 auto-description-btn">
              <i class="fas fa-magic me-1"></i>Auto-Description
            </button>
            <button type="button" class="btn btn-outline-danger btn-sm remove-product-row">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="row mt-3">
          <div class="col-12">
            <textarea class="form-control product-description border-0 shadow-none bg-white bg-opacity-75" rows="1" placeholder="Product marketing description..."></textarea>
          </div>
        </div>
      </div>
    </div>
  `);

  $('#product-rows').append($row);
  calculateTotal();
}

function calculateTotal() {
  let subtotal = 0;
  $('.product-row').each(function() {
    const price = parseFloat($(this).find('.product-price').val() as string) || 0;
    const quantity = parseInt($(this).find('.product-quantity').val() as string) || 0;
    subtotal += price * quantity;
  });
  
  // Apply 5% tax to total for display (matching backend logic)
  const totalWithTax = subtotal * 1.05;
  $('#po-total-amount').text(totalWithTax.toFixed(2));
}

// Navigation logic
function showView(viewName: 'dashboard' | 'create-po' | 'login') {
  if (viewName !== 'login' && !isAuthenticated()) {
    showView('login');
    return;
  }

  // Hide all views first
  $('#login-view, #dashboard-view, #create-po-view').addClass('d-none');
  $('.nav-link').removeClass('active');

  if (viewName === 'login') {
    $('#login-view').removeClass('d-none');
    $('.navbar-nav').addClass('d-none');
  } else if (viewName === 'dashboard') {
    $('#dashboard-view').removeClass('d-none');
    $('.navbar-nav').removeClass('d-none');
    $('#nav-dashboard').addClass('active');
    loadDashboard();
  } else if (viewName === 'create-po') {
    $('#create-po-view').removeClass('d-none');
    $('.navbar-nav').removeClass('none');
    $('#nav-create-po').addClass('active');
    loadFormData();
  }
}

// Initialize
$(document).ready(() => {
  initAuth((user: User | null) => {
    if (user) {
      $('#user-profile').removeClass('d-none');
      $('#user-info').text(user.name);
      if (user.picture) {
        $('#user-avatar').attr('src', user.picture);
      } else {
        $('#user-avatar').attr('src', `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`);
      }
      showView('dashboard');
    } else {
      $('#user-profile').addClass('d-none');
      showView('login');
    }
  });

  $('#btn-demo-login-splash').on('click', () => {
    $('#btn-demo-login').click();
  });

  $('#nav-dashboard').on('click', (e) => {
    e.preventDefault();
    showView('dashboard');
  });

  $('#nav-create-po').on('click', (e) => {
    e.preventDefault();
    showView('create-po');
  });

  $('#btn-back-to-dashboard').on('click', () => {
    showView('dashboard');
  });

  $('#add-product-row').on('click', () => {
    addProductRow();
  });

  $('#product-rows').on('click', '.remove-product-row', function() {
    $(this).closest('.product-row').remove();
    calculateTotal();
  });

  $('#product-rows').on('change', '.product-select', function() {
    const $row = $(this).closest('.product-row');
    const price = $(this).find(':selected').data('price') || 0;
    $row.find('.product-price').val(price);
    calculateTotal();
  });

  $('#product-rows').on('input', '.product-quantity', function() {
    calculateTotal();
  });

  $('#product-rows').on('click', '.auto-description-btn', function() {
    const $row = $(this).closest('.product-row');
    const productName = $row.find('.product-select option:selected').text().split('(')[0].trim();
    if (!productName) {
      alert('Please select a product first.');
      return;
    }

    // Simulate Gen AI API call
    const prompt = `Generate a professional 2-sentence marketing description for a product named "${productName}".`;
    console.log('Simulating Gen AI call with prompt:', prompt);
    const generatedDescription = `This high-quality ${productName} is designed for excellence, offering both reliability and performance. Perfect for professionals seeking to enhance their productivity and workflow.`
    
    $row.find('.product-description').val(generatedDescription);
  });

  $('#create-po-form').on('submit', async (e) => {
    e.preventDefault();
    
    const vendor_id = parseInt($('#vendor-select').val() as string);
    const reference_no = `PO-${Date.now()}`;
    
    const items: { product_id: number; quantity: number; unit_price: number }[] = [];
    $('.product-row').each(function() {
      const product_id = parseInt($(this).find('.product-select').val() as string);
      const quantity = parseInt($(this).find('.product-quantity').val() as string);
      const unit_price = parseFloat($(this).find('.product-price').val() as string);
      
      if (product_id && quantity > 0) {
        items.push({ product_id, quantity, unit_price });
      }
    });

    if (items.length === 0) {
      alert('Please add at least one product');
      return;
    }

    try {
      await createPurchaseOrder({
        reference_no,
        vendor_id,
        items
      });
      alert('Purchase Order created successfully!');
      showView('dashboard');
    } catch (error) {
      console.error('Error creating PO:', error);
      alert('Failed to create Purchase Order');
    }
  });
});
