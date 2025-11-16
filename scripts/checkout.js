import { renderOrderSummary } from "./checkout/orderSummary.js";
import { renderPaymentSummary } from "./checkout/paymentSummary.js";
import { loadProducts, loadProductsFetch } from "../data/products.js";
import { loadCart } from "../data/cart.js";
import { cart } from "../data/cart.js";

async function loadPage() {
  try{
    await loadProductsFetch();

    const value = await new Promise((resolve) => {
      loadCart(() => {
        resolve('value 3');
      });
    });
  } catch(error) {
    console.log('unexpected-error. pleaase try again later');
  }

  updateCheckoutItemsCount();
  renderOrderSummary();
  renderPaymentSummary();
}

export function updateCheckoutItemsCount() {
  let totalItems = 0;
  cart.forEach((cartItem) => {
    totalItems += cartItem.quantity;
  });

  const itemsText = totalItems === 1 ? 'item' : 'items';
  const checkoutItemsCountElement = document.querySelector('.js-checkout-items-count');
  if (checkoutItemsCountElement) {
    checkoutItemsCountElement.textContent = `${totalItems} ${itemsText}`;
  }
}

loadPage();

/*
Promise.all([
  loadProductsFetch(),
  new Promise((resolve) => {
    loadCart(() => {
      resolve();
    });
  })
]).then(() => {
  renderOrderSummary();
  renderPaymentSummary();
});
*/

// new Promise((resolve) => {
//   loadProducts(() => {
//     resolve('');
//   });

// }).then(() => {

//   return new Promise((resolve) => {
//     loadCart(() => {
//       resolve();
//     });
//   });

// }).then(() => {
//     renderOrderSummary();
//     renderPaymentSummary();
// });

/*
loadProducts(() => {
  loadCart(() => {
    renderOrderSummary();
    renderPaymentSummary();
  });
}); 
*/