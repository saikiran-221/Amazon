import { orders } from '../data/orders.js';
import { getProduct, loadProductsFetch } from '../data/products.js';
import { getDeliveryOption } from '../data/deliveryOptions.js';
import { formatCurrency } from './utils/price.js';
import { addToCart } from '../data/cart.js';
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';

async function renderOrdersPage() {
  try {
    await loadProductsFetch();

    if (orders.length === 0) {
      document.querySelector('.js-orders-grid').innerHTML = `
        <div class="no-orders-message">
          You have no orders yet.
        </div>
      `;
      return;
    }

    let ordersHTML = '';

    orders.forEach((order) => {
      const orderDate = dayjs(order.orderTime);
      const orderDateString = orderDate.format('MMMM D, YYYY');
      const totalPriceString = `$${formatCurrency(order.totalPriceCents)}`;

      ordersHTML += `
        <div class="order-container">
          <div class="order-header">
            <div class="order-header-left-section">
              <div class="order-date">
                <div class="order-header-label">Order Placed:</div>
                <div>${orderDateString}</div>
              </div>
              <div class="order-total">
                <div class="order-header-label">Total:</div>
                <div>${totalPriceString}</div>
              </div>
            </div>

            <div class="order-header-right-section">
              <div class="order-header-label">Order ID:</div>
              <div>${order.id}</div>
            </div>
          </div>

          <div class="order-details-grid">
      `;

      order.products.forEach((orderProduct) => {
        const matchingproduct = getProduct(orderProduct.productId);
        
        if (!matchingproduct) {
          return;
        }

        let deliveryOptionId = orderProduct.deliveryOptionId;
        
        if (!deliveryOptionId && orderProduct.deliveryOption) {
          deliveryOptionId = orderProduct.deliveryOption.id || orderProduct.deliveryOption;
        }
        
        if (deliveryOptionId !== undefined && deliveryOptionId !== null) {
          deliveryOptionId = String(deliveryOptionId);
        } else {
          console.log('Warning: deliveryOptionId not found in order product:', orderProduct);
          console.log('Full order structure:', order);
          deliveryOptionId = '1';
        }
        
        const deliveryOption = getDeliveryOption(deliveryOptionId);
        const deliveryDate = dayjs(order.orderTime).add(deliveryOption.deliveryDays, 'days');
        const deliveryDateString = deliveryDate.format('MMMM D, YYYY');

        ordersHTML += `
            <div class="product-image-container">
              <img src="${matchingproduct.image}">
            </div>

            <div class="product-details">
              <div class="product-name">
                ${matchingproduct.name}
              </div>
              <div class="product-delivery-date">
                Arriving on: ${deliveryDateString}
              </div>
              <div class="product-quantity">
                Quantity: ${orderProduct.quantity}
              </div>
              <button class="buy-again-button button-primary js-buy-again-button" 
                data-product-id="${matchingproduct.id}"
                data-quantity="${orderProduct.quantity}">
                <img class="buy-again-icon" src="images/icons/buy-again.png">
                <span class="buy-again-message">Buy it again</span>
              </button>
            </div>

            <div class="product-actions">
              <a href="tracking.html?orderId=${order.id}&productId=${matchingproduct.id}">
                <button class="track-package-button button-secondary">
                  Track package
                </button>
              </a>
            </div>
        `;
      });

      ordersHTML += `
          </div>
        </div>
      `;
    });

    document.querySelector('.js-orders-grid').innerHTML = ordersHTML;

    document.querySelectorAll('.js-buy-again-button').forEach((button) => {
      button.addEventListener('click', () => {
        const productId = button.dataset.productId;
        const quantity = parseInt(button.dataset.quantity);
        
        for (let i = 0; i < quantity; i++) {
          addToCart(productId);
        }
        
        window.location.href = 'checkout.html';
      });
    });
  } catch (error) {
    console.log('Unexpected error. Please try again later.');
    document.querySelector('.js-orders-grid').innerHTML = `
      <div class="error-message">
        Unexpected error. Please try again later.
      </div>
    `;
  }
}

renderOrdersPage();

