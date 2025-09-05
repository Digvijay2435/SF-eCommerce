import { LightningElement, track } from 'lwc';
import addAddressModal from 'c/addAddressModal';
import getAllAddress from '@salesforce/apex/UserController.getAllAddress';
import updateAddress from '@salesforce/apex/UserController.updateAddress';

export default class ECommerceManageAddress extends LightningElement {

    userDetails;
    @track addresses;

    connectedCallback() {
        this.getUserInfo();
    }

    getUserInfo() {
        const userInfo = sessionStorage.getItem('ecommerce-userinfo');
        if (userInfo) {
            const user = JSON.parse(userInfo);
            this.userDetails = user;
            this.getSavedAddresses(this.userDetails.userId);
        }
    }

    getSavedAddresses(userId) {
        getAllAddress({ userId: userId })
            .then(result => {
                if (result.statusCode == 200) {
                    this.addresses = JSON.parse(result.responseBody).data;
                    console.log('Addresses : ', JSON.stringify(this.addresses));
                }
            }).catch(error => {
                console.error(error);
            });
    }

    onAddAddress() {
        console.log("Inside Add Address");
        addAddressModal.open({
            userId: this.userDetails.userId,
            size: "small"
        }).then(result => {
           
            if(result === "Cancelled" || !result){
                return;
            }

            this.addresses.push(result.newAddress);
        });
    }

    onEdit(event) {
        const addressId = event.target.dataset.id;

        this.template.querySelectorAll('.edit-address').forEach(item => {
            item.style.display = 'none';
        });

        const editDiv = this.template.querySelector(`.edit-address[data-id="${addressId}"]`);

        const detailsDiv = this.template.querySelector(`.address-details-container[data-id="${addressId}"]`);

        if (editDiv && detailsDiv) {
            editDiv.style.display = 'block';
            detailsDiv.style.display = 'none';
        }
    }

    updateAddressFields(event) {
        console.log('Inside Event Handler');
        console.log('Event Details : ', JSON.stringify(event.detail));
        const addressId = event.detail.addressId;

        let address = this.addresses.find(address => address._id === addressId);

        if (address) {
            address.state = event.detail.state;
            address.city = event.detail.city;
            address.area = event.detail.area;
            address.zipcode = event.detail.zipcode;
        }

        console.log('Addresses updated: ', JSON.stringify(this.addresses));
    }

    onCancel(event) {
        const addressId = event.target.dataset.id;
        this.toggleEditMode(addressId);

    }

    toggleEditMode(addressId) {
        const editDiv = this.template.querySelector(`.edit-address[data-id="${addressId}"]`);
        const detailsDiv = this.template.querySelector(`.address-details-container[data-id="${addressId}"]`);
        if (editDiv && detailsDiv) {
            editDiv.style.display = 'none';
            detailsDiv.style.display = 'block';
        }
    }

    onSave(event) {

        const addressId = event.target.dataset.id;
        let address = this.addresses.find(address => address._id === addressId);
        const inputs = this.template.querySelectorAll(`lightning-input[data-id="${addressId}"]`);
        inputs.forEach(input => {
            address[input.name] = input.value;
        });
        console.log('$AddressTOUpdate: ', JSON.stringify(address));
        updateAddress({ addressId: addressId, requestBody: JSON.stringify(address) })
            .then(result => {

                if (result.statusCode === 200) {

                    const response = JSON.parse(result.responseBody).data;
                    let index = this.addresses.findIndex(item => item._id === addressId);

                    if (index != -1) {
                        this.addresses[index] = { ...this.addresses[index], ...address };
                    }

                    console.log('Updated : ', JSON.stringify(this.addresses));
                }

                this.toggleEditMode(addressId);

            }).catch(error => {
                console.error(error);
            });
    }


    onDelete(event) {
        //const addressId = event.target.dataset.id;
        //TO DO - DELETE API  IN NODE.JS, APEX, HERE...
    }
}