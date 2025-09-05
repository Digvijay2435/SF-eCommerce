import { api, track, wire } from 'lwc';
import LightningModal from 'lightning/modal';
import createPaymentLinks from '@salesforce/apex/PaymentMethodController.createPaymentLinks';
import getAllPaymentMethods from '@salesforce/apex/PaymentMethodController.getAllPaymentMethods';
import UPI_LOGO from '@salesforce/resourceUrl/upi_logo';

const HEADER_LABEL = 'Select Payment Method';
export default class PaymentGateway extends LightningModal {
    headerLabel = HEADER_LABEL;
    @api userId;
    @api userDetails;
    @api finalAmount;
    @api cartId;
    @track paymentMethods = [];
    upiLogo = UPI_LOGO;
    selectedPayMethod;

    @wire(getAllPaymentMethods, { userId : '$userId'})
    getPaymentMethods({error, data}){
        if(error){
            console.error(error);
        }
        else if(data){
            if(data.statusCode === 200){
                const parsedData = JSON.parse(data.responseBody)?.data;
                this.paymentMethods = parsedData;
            }else{
                console.log('No data, Status Code :  ', data.statusCode);
            }
        }
    }

    

    async onPay() {
        const paymentData = this.generatePaymentData();
        createPaymentLinks({ requestBody: JSON.stringify(paymentData) })
            .then(result => {
                console.log('Response : ' + JSON.stringify(result));
                const parsedResult = JSON.parse(result.responseBody);
                const payment_link = parsedResult.short_url;
                console.log('Payment Link : ' + payment_link);
                if (payment_link) {
                    this.closeModal(payment_link);
                }
            })
    }


    generatePaymentData(){
        const paymentData = {
            amount: this.finalAmount * 100,
            currency: "USD",
            accept_partial: true,
            first_min_partial_amount: (parseInt(this.finalAmount) / 10)*100,
            expire_by: Date.now() + 600000 ,
            reference_id: this.cartId + Math.floor(Math.random() * 1000),
            description: `CartId - ${this.cartId}`  ,
            customer: {
                name: this.userDetails.name,
                contact: this.selectedPayMethod.phoneNumber,
                email: this.userDetails.email
            },
            notify: {
                sms: true,
                email: true
            },
            reminder_enable: true,
            notes: {
                policy_name: this.cartIds
            },
            callback_url: "https://digvijay4-dev-ed.develop.my.site.com/eCommerce/",
            callback_method: "get"
        }
        return paymentData;
    }


    onPayMethodSelection(event){
        const selectedPayMethodId  = event.target.dataset.id;
        const checkboxes = this.template.querySelectorAll('input[type="radio"]');
        checkboxes.forEach(checkbox => {
            if (checkbox !== event.target) {
                checkbox.checked = false; 
            }
        });
        event.target.checked = true;

        this.selectedPayMethod = this.paymentMethods.find(item => {
            return item._id === selectedPayMethodId;
        });
    }

    closeModal(payment_link){
        this.close({
            payment_link : payment_link
        });
    }
}