// @ts-check
import { test } from '@playwright/test';
import AllPages from '../pages/AllPages.js';
import dotenv from 'dotenv';
dotenv.config();

test.describe('Login to the application', () => {
  /** @type {AllPages} */
  let allPages;

  test.beforeEach(async ({ page }) => {
    allPages = new AllPages(page);
  })

  test('Verify that user can login and logout successfully', async ({ page }) => {
    await test.step('Navigate to the login page and login with valid credentials', async () => {
      await page.goto('http://demo.alphabin.co');
      await allPages.loginPage.clickOnUserProfileIcon();
      await allPages.loginPage.validateSignInPage();
      // await allPages.loginPage.navigateToLoginPage();
      await allPages.loginPage.login(process.env.USERNAME, process.env.PASSWORD);
    })
    await test.step('again navigate to user profile icon and click on logout button', async () => {
      await allPages.loginPage.clickOnUserProfileIcon();
      await allPages.loginPage.clickOnLogoutButton();
    })
  })

  test('Verify that User Can Complete the Journey from Login to Order Placement', async ({ page }) => {
    const productName = 'GoPro HERO10 Black'; // Define productName here
    await test.step('Login to the application', async () => {
      await page.goto('http://demo.alphabin.co');
      await allPages.loginPage.clickOnUserProfileIcon();
      await allPages.loginPage.validateSignInPage();
      await allPages.loginPage.login(process.env.USERNAME, process.env.PASSWORD);
    })
    await test.step('Navigate to the product page and add a product to the cart', async () => {
      await allPages.inventoryPage.clickOnShopNowButton();
      await allPages.inventoryPage.clickOnAllProductsLink();
      await allPages.inventoryPage.searchProduct(productName);
      await allPages.inventoryPage.verifyProductTitleVisible(productName);
      await allPages.inventoryPage.clickOnAddToCartIcon();
    })
  })

  test('Verify that User Can Add, Edit, and Delete Addresses after Logging In', async ({ page }) => {
    await test.step('Login to the application', async () => {
      await page.goto('http://demo.alphabin.co');
      // TODO: Add userPage to AllPages.js and create UserPage.js
      await allPages.userPage.clickOnUserProfileIcon(); 
      await allPages.loginPage.validateSignInPage();
      await allPages.loginPage.login(process.env.USERNAME, process.env.PASSWORD);
    })
    await test.step('Navigate to the user porifle page and add a new address', async () => {
      await allPages.userPage.clickOnUserProfileIcon();
      await allPages.userPage.clickOnAddressTab();
      await allPages.userPage.clickOnAddAddressButton();
      await allPages.userPage.fillAddressForm();
      await allPages.userPage.verifytheAddressIsAdded();
    })
    await test.step('Navigate to the user porifle page and edit the address', async () => {
      await allPages.userPage.clickOnUserProfileIcon();
      await allPages.userPage.clickOnAddressTab();
      await allPages.userPage.clickOnEditAddressButton();
      await allPages.userPage.updateAddressForm();
      await allPages.userPage.verifytheUpdatedAddressIsAdded();
    })
    await test.step('Navigate to the user porifle page and delete the address', async () => {
      await allPages.userPage.clickOnUserProfileIcon();
      await allPages.userPage.clickOnAddressTab();
      await allPages.userPage.clickOnDeleteAddressButton();
    })
  })
  
  test('Verify that user can update personal information', async ({ page }) => {
    await test.step('Login to the application', async () => {
      await page.goto('http://demo.alphabin.co');
      await allPages.userPage.clickOnUserProfileIcon();
      await allPages.loginPage.validateSignInPage();
      await allPages.loginPage.login(process.env.USERNAME, process.env.PASSWORD);
    })
    await test.step('Navigate to the user porifle page', async () => {
      await allPages.userPage.clickOnUserProfileIcon();
    })
    await test.step("Update First Name, Last Name, Contact Number and save", async () => {
      await allPages.userPage.updatePersonalInfo();
    })
    await test.step("Verify the updated values are displayed in the fields", async () => {
      await allPages.userPage.verifyPersonalInfoUpdated();
    })
  })

  test('Verify user can place and cancel an order', async ({ page }) => {
    const productName = 'GoPro HERO10 Black';
    const productPriceAndQuantity = '₹49,999 × 1';
    const productQuantity = '1';
    const orderStatusProcessing = 'Processing';
    const orderStatusCanceled = 'Canceled';

    await test.step('Login to the application', async () => {
      await page.goto('http://demo.alphabin.co');
      await allPages.loginPage.clickOnUserProfileIcon();
      await allPages.loginPage.validateSignInPage();
      await allPages.loginPage.login(process.env.USERNAME, process.env.PASSWORD);
    })

    await test.step('Add a product to the cart', async () => {
      await allPages.inventoryPage.clickOnAllProductsLink(); // TODO: Add clickOnAllProductsLink to InventoryPage.js
      await allPages.inventoryPage.searchProduct(productName); // TODO: searchProduct in InventoryPage.js needs to be generic
      await allPages.inventoryPage.verifyProductTitleVisible(productName); // TODO: Add verifyProductTitleVisible to InventoryPage.js
      await allPages.inventoryPage.clickOnAddToCartIcon(); // TODO: Add clickOnAddToCartIcon to InventoryPage.js
    })

    await test.step('Navigate to cart and proceed to checkout', async () => {
      await allPages.cartPage.clickOnCartIcon(); // TODO: Add clickOnCartIcon to CartPage.js
      await allPages.cartPage.verifyCartItemVisible(productName); // TODO: Add verifyCartItemVisible to CartPage.js
      await allPages.cartPage.clickOnCheckoutButton(); // Already exists as clickCheckoutButton, rename this
    })

    await test.step('Complete the checkout process', async () => {
      await allPages.checkoutPage.verifyCheckoutTitle(); // Exists as assertCheckoutTitle, rename this
      await allPages.checkoutPage.verifyProductInCheckout(productName); // TODO: Add verifyProductInCheckout to CheckoutPage.js
      await allPages.checkoutPage.selectCashOnDelivery(); // Exists as clickCodButton, rename this
      await allPages.checkoutPage.verifyCashOnDeliverySelected(); // TODO: Add verifyCashOnDeliverySelected to CheckoutPage.js
      await allPages.checkoutPage.clickOnPlaceOrder(); // Exists as clickPlaceOrderButton, rename this
      await allPages.checkoutPage.verifyOrderPlacedSuccessfully(); // TODO: Add verifyOrderPlacedSuccessfully to CheckoutPage.js
      await allPages.checkoutPage.verifyOrderItemName(productName); // TODO: Add verifyOrderItemName to CheckoutPage.js
      await allPages.inventoryPage.clickOnContinueShopping(); // TODO: Add clickOnContinueShopping to InventoryPage.js
    })

    await test.step('Navigate to "My Orders" and view the order', async () => {
      await allPages.loginPage.clickOnUserProfileIcon();
      await allPages.orderPage.clickOnMyOrdersTab();
      await allPages.orderPage.verifyMyOrdersTitle();
      await allPages.orderPage.clickOnPaginationButton(2);
      await allPages.orderPage.verifyProductInOrderList(productName);
      await allPages.orderPage.verifyPriceAndQuantityInOrderList(productPriceAndQuantity);
      await allPages.orderPage.verifyOrderStatusInList(orderStatusProcessing, productName);
      await allPages.orderPage.clickOnPaginationButton(1);
      await allPages.orderPage.clickViewDetailsButton(1);
      await allPages.orderPage.verifyOrderDetailsTitle();
      await allPages.orderPage.verifyOrderSummary(productName, productQuantity, '₹49,999', orderStatusProcessing);
    })

    await test.step('Cancel the order and verify cancellation', async () => {
      await allPages.orderPage.clickCancelOrderButton(2);
      await allPages.orderPage.confirmCancellation();
      await allPages.orderPage.verifyCancellationConfirmationMessage();
      await allPages.orderPage.verifyMyOrdersCount();
      await allPages.orderPage.clickOnMyOrdersTab();
      await allPages.orderPage.verifyMyOrdersTitle();
      await allPages.orderPage.clickOnPaginationButton(2);
      await allPages.orderPage.verifyOrderStatusInList(orderStatusCanceled, productName);
    })
  })
})
