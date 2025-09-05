import { LightningElement } from 'lwc';
import PAYMENT_METHODS from '@salesforce/resourceUrl/PAYMENT_METHODS';
import SOCIAL_MEDIA from '@salesforce/resourceUrl/SOCIAL_MEDIA';
import COPYRIGHT from '@salesforce/resourceUrl/COPYRIGHT';

export default class ECommerceFooter extends LightningElement {

    copyright = COPYRIGHT;

    paymentMethods = [
        `${PAYMENT_METHODS}/payment-methods/visa.png`,
        `${PAYMENT_METHODS}/payment-methods/paypal.png`,
        `${PAYMENT_METHODS}/payment-methods/american-express.png`,
        `${PAYMENT_METHODS}/payment-methods/card.png`,
        `${PAYMENT_METHODS}/payment-methods/payment.png`
    ];

    socialMedia = [
        `${SOCIAL_MEDIA}/social-media/instagram.png`,
        `${SOCIAL_MEDIA}/social-media/linkedin.png`,
        `${SOCIAL_MEDIA}/social-media/twitter.png`,
        `${SOCIAL_MEDIA}/social-media/facebook.png`,
    ];
}