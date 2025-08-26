// @ts-check
import { expect, test } from '@playwright/test';
import AllPages from '../pages/AllPages.js';
import dotenv from 'dotenv';
dotenv.config();

test.describe('Order Placement from Scratch', () => {
  /** @type {AllPages} */
  let allPages;
  let email;
  let firstName;
  let lastName;

  test.beforeAll(async () => {
    email = `test+${Date.now()}@test.com`;
    firstName = `Test`;
    lastName = `User`;
  })

  test.beforeEach(async ({page}) => {
    allPages = new AllPages(page);
    await page.goto('http://demo.alphabin.co');
    await allPages.loginPage.clickOnUserProfileIcon();
    await allPages.loginPage.validateSignInPage();
    await allPages.loginPage.clickOnSignupLink();
    await allPages.signupPage.assertSignupPage();
    await allPages.signupPage.signup(firstName, lastName, email, process.env.PASSWORD);
    await allPages.signupPage.verifySuccessSignUp();
  })

  test('Verify that a New User Can Successfully Complete the Journey from Registration to a Single Order Placement', async ({ page }) => {
    let productName;
    let productPrice;
    let productReviewCount;

    await test.step('Login as the newly registered user', async () => {
        await allPages.loginPage.validateSignInPage();
        await allPages.loginPage.login(email, process.env.PASSWORD);
        await allPages.loginPage.verifySuccessSignIn();
        await expect(allPages.homePage.getHomeNav()).toBeVisible({ timeout: 30000 });
    });

    await test.step('Navigate to All Products page', async () => {
        await allPages.homePage.clickAllProductsNav();
        await allPages.allProductsPage.assertAllProductsTitle();
    });

    await test.step('Select the first product and add to wishlist', async () => {
        productName = await allPages.allProductsPage.getNthProductName(1);
        console.log(productName);

        productPrice = await allPages.allProductsPage.getNthProductPrice(1);
        console.log(productPrice);

        productReviewCount = await allPages.allProductsPage.getNthProductReviewCount(1);
        console.log(productReviewCount);

        await allPages.allProductsPage.clickNthProductWishlistIcon(1);
        await expect(allPages.allProductsPage.getNthProductWishlistIconCount(1)).toContainText('1');

        await allPages.allProductsPage.clickNthProduct(1);
    });

    await test.step('Verify product details on Product Details page', async () => {
        await allPages.productDetailsPage.assertProductNameTitle(productName);
        await allPages.productDetailsPage.assertProductPrice(productName, productPrice);
        await allPages.productDetailsPage.assertProductReviewCount(productName, productReviewCount);
        await expect(allPages.allProductsPage.getNthProductWishlistIconCount(1)).toContainText('1');
    });

    await test.step('Add product to cart', async () => {
        await allPages.productDetailsPage.clickAddToCartButton();
    });

    await test.step('Go to cart, increase quantity, and verify cart details', async () => {
        await allPages.productDetailsPage.clickCartIcon();
        await allPages.cartPage.assertYourCartTitle();
        expect(allPages.cartPage.getCartItemName()).toContainText(productName, { timeout: 10000 });
        expect(allPages.cartPage.getCartItemPrice()).toContainText(productPrice);
        expect(allPages.cartPage.getCartItemQuantity()).toContainText('1');
        await allPages.cartPage.clickIncreaseQuantityButton();
        await expect(allPages.cartPage.getCartItemQuantity()).toContainText('2');
        const cleanPrice = productPrice.replace(/[₹,]/g, '');
        const priceValue = parseFloat(cleanPrice) * 2;
        await expect(allPages.cartPage.getTotalValue()).toContainText(priceValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
        await allPages.cartPage.clickOnCheckoutButton(); // Updated method name
    });

    await test.step('Fill shipping address and save', async () => {
        await allPages.checkoutPage.verifyCheckoutTitle(); // Updated method name
        await allPages.checkoutPage.fillShippingAddress(firstName, email, 'New York', 'New York', '123 Main St', '10001', 'United States');
        await allPages.checkoutPage.clickSaveAddressButton();
        await allPages.checkoutPage.assertAddressAddedToast();
    });

    await test.step('Select COD payment, verify order summary, and place order', async () => {
        await allPages.checkoutPage.selectCashOnDelivery(); // Updated method name
        await allPages.checkoutPage.verifyCheckoutTitle(); // Updated method name
        await allPages.checkoutPage.assertOrderSummaryTitle();
        await expect(allPages.checkoutPage.getOrderSummaryImage()).toBeVisible();
        await expect(allPages.checkoutPage.getOrderSummaryProductName()).toContainText(productName);
        await allPages.checkoutPage.verifyProductInCheckout(productName);
        await expect(allPages.checkoutPage.getOrderSummaryProductQuantity()).toContainText('2');
        await expect(allPages.checkoutPage.getOrderSummaryProductPrice()).toContainText(productPrice);
        const cleanPrice = productPrice.replace(/[₹,]/g, '');
        const subtotalValue = parseFloat(cleanPrice) * 2;
        const formattedSubtotal = subtotalValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        expect(await allPages.checkoutPage.getOrderSummarySubtotalValue()).toContain(formattedSubtotal);
        await expect(allPages.checkoutPage.getOrderSummaryShippingValue()).toContainText('Free');
        await allPages.checkoutPage.clickOnPlaceOrder(); // Updated method name
    });

    await test.step('Verify order details and information after placing order', async () => {
        await allPages.orderDetailsPage.assertOrderDetailsTitle();
        await allPages.orderDetailsPage.assertOrderPlacedName();
        await allPages.orderDetailsPage.assertOrderPlacedMessage();
        await allPages.orderDetailsPage.assertOrderPlacedDate();
        await allPages.orderDetailsPage.assertOrderInformationTitle();
        await allPages.orderDetailsPage.assertOrderConfirmedTitle();
        await allPages.orderDetailsPage.assertOrderConfirmedMessage();
        await allPages.orderDetailsPage.assertShippingDetailsTitle();
        await allPages.orderDetailsPage.assertShippingEmailValue(email);
        const cleanPrice = productPrice.replace(/[₹,]/g, '');
        const subtotalValue = parseFloat(cleanPrice) * 2;
        const formattedSubtotal = subtotalValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        await allPages.orderDetailsPage.assertPaymentMethodAmount(formattedSubtotal);
        await allPages.orderDetailsPage.assertDeliveryAddressLabel();
        await allPages.orderDetailsPage.assertDeliveryAddressValue();
        await allPages.orderDetailsPage.assertContinueShoppingButton();
    });

    await test.step('Verify order summary on Order Details page and return to home', async () => {
        await allPages.orderDetailsPage.assertOrderSummaryTitle();
        await allPages.orderDetailsPage.assertOrderSummaryProductName(productName);
        await allPages.orderDetailsPage.assertOrderSummaryProductQuantity('2');
        await allPages.orderDetailsPage.assertOrderSummaryProductPrice(productPrice);
        const cleanPrice = productPrice.replace(/[₹,]/g, '');
        const subtotalValue = parseFloat(cleanPrice) * 2;
        const formattedSubtotal = subtotalValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        await allPages.orderDetailsPage.assertOrderSummarySubtotalValue(formattedSubtotal);
        await allPages.orderDetailsPage.assertOrderSummaryShippingValue('Free');
        await allPages.orderDetailsPage.assertOrderSummaryTotalValue(formattedSubtotal);
        await allPages.orderDetailsPage.clickBackToHomeButton();
    });
  })
})
