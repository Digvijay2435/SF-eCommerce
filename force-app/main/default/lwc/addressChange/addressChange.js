import { api, wire } from 'lwc';
import LightningModal from 'lightning/modal';
import getAllAddress from '@salesforce/apex/UserController.getAllAddress';

const heading = "Select Delivery Address";

export default class AddressChange extends LightningModal {
    headerLabel = heading;
    @api userId;
    addresses = [];
    deliveryAddressId;

    @wire(getAllAddress, {userId : '$userId'})
    addressApiResponse({error, data}){
        if(error){
            console.error(error);
        }
        else if(data){
            if(data.statusCode === 200){
                console.log('Data : ' + JSON.stringify(data));
                const response = JSON.parse(data.responseBody);
                this.addresses = response.data;
                this.deliveryAddressId = this.addresses[0]._id;
            }
        }
    }
    
    onAddressSelection(event){
        this.deliveryAddressId  = event.target.dataset.id;
        const checkboxes = this.template.querySelectorAll('input[type="radio"]');
        checkboxes.forEach(checkbox => {
            if (checkbox !== event.target) {
                checkbox.checked = false; 
            }
        });
        event.target.checked = true;
    }

    onSaveAndContinue(){
        const selectedAddress = this.addresses.find(item => {
            return item._id === this.deliveryAddressId;
        });
        this.close({
            selectedAddress : selectedAddress
        });
    }
 
}