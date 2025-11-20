import { orders } from '../data/orders.js';
import { getProduct, loadProductsFetch } from '../data/products.js';
import { getDeliveryOption } from '../data/deliveryOptions.js';
import dayjs from 'https://unpkg.com/dayjs@1.11.10/esm/index.js';

async function renderTrackingPage() {
  try {
    await loadProductsFetch();

    const url = new URL(window.location.href);
    const orderId = url.searchParams.get('orderId');
    const productId = url.searchParams.get('productId');

    if (!orderId || !productId) {
      document.querySelector('.js-tracking-container').innerHTML = `
        <div class="error-message">
          Missing order ID or product ID. Please go back to your orders page.
        </div>
      `;
      return;
    }

    let matchingOrder;
    orders.forEach((order) => {
      if (order.id === orderId) {
        matchingOrder = order;
      }
    });

    if (!matchingOrder) {
      document.querySelector('.js-tracking-container').innerHTML = `
        <div class="error-message">
          Order not found. Please go back to your orders page.
        </div>
      `;
      return;
    }

    let matchingProduct;
    matchingOrder.products.forEach((orderProduct) => {
      if (orderProduct.productId === productId) {
        matchingProduct = orderProduct;
      }
    });

    if (!matchingProduct) {
      document.querySelector('.js-tracking-container').innerHTML = `
        <div class="error-message">
          Product not found in this order. Please go back to your orders page.
        </div>
      `;
      return;
    }

    const matchingproduct = getProduct(productId);
    if (!matchingproduct) {
      document.querySelector('.js-tracking-container').innerHTML = `
        <div class="error-message">
          Product information not found. Please go back to your orders page.
        </div>
      `;
      return;
    }

    const deliveryOptionId = matchingProduct.deliveryOptionId || matchingProduct.deliveryOption?.id || '1';
    const deliveryOption = getDeliveryOption(deliveryOptionId);
    const orderDate = dayjs(matchingOrder.orderTime);
    const deliveryDate = orderDate.add(deliveryOption.deliveryDays, 'days');
    const deliveryDateString = deliveryDate.format('dddd, MMMM D');

    const today = dayjs();
    const daysSinceOrder = today.diff(orderDate, 'days');
    const daysUntilDelivery = deliveryDate.diff(today, 'days');

    let progressBarWidth;
    let isPreparingComplete = false;
    let isShippedComplete = false;
    let isDeliveredComplete = false;

    if (daysUntilDelivery <= 0) {
      progressBarWidth = '100%';
      isPreparingComplete = true;
      isShippedComplete = true;
      isDeliveredComplete = true;
    } else if (daysSinceOrder >= deliveryOption.deliveryDays * 0.5) {
      progressBarWidth = '50%';
      isPreparingComplete = true;
      isShippedComplete = true;
      isDeliveredComplete = false;
    } else {
      progressBarWidth = '0%';
      isPreparingComplete = true;
      isShippedComplete = false;
      isDeliveredComplete = false;
    }

    const trackingHTML = `
      <div class="order-tracking">
        <a class="back-to-orders-link link-primary" href="orders.html">
          View all orders
        </a>

        <div class="delivery-date">
          Arriving on ${deliveryDateString}
        </div>

        <div class="product-info">
          ${matchingproduct.name}
        </div>

        <div class="product-info">
          Quantity: ${matchingProduct.quantity}
        </div>

        <img class="product-image" src="${matchingproduct.image}">

        <div class="progress-labels-container">
          <div class="progress-label ${isPreparingComplete ? 'current-status' : ''}">
            Preparing
          </div>
          <div class="progress-label ${isShippedComplete ? 'current-status' : ''}">
            Shipped
          </div>
          <div class="progress-label ${isDeliveredComplete ? 'current-status' : ''}">
            Delivered
          </div>
        </div>

        <div class="progress-bar-container">
          <div class="progress-bar" style="width: ${progressBarWidth}"></div>
        </div>
      </div>
    `;

    document.querySelector('.js-tracking-container').innerHTML = trackingHTML;
  } catch (error) {
    console.log('Unexpected error. Please try again later.');
    document.querySelector('.js-tracking-container').innerHTML = `
      <div class="error-message">
        Unexpected error. Please try again later.
      </div>
    `;
  }
}

renderTrackingPage();

