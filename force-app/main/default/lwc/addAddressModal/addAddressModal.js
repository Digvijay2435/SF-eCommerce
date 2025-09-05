import { api } from 'lwc';
import LightningModal from 'lightning/modal';
import createAddress from '@salesforce/apex/UserController.createAddress';

export default class AddAddressModal extends LightningModal {
    @api userId;
    headerLabel = "Add Address";
    area = "";
    address = {};

    onCancel() {
        this.close("Cancelled");
    }

    onSave() {
        const reportValidation = this.validateAddressFields();

        const isAreaInvalid = this.validateAreaField();

        if (reportValidation && isAreaInvalid) {
            return;
        }

        createAddress({ requestBody: JSON.stringify(this.address) })
            .then(result => {
                if (result.statusCode === 201) {
                    const response = JSON.parse(result.responseBody).data;
                    console.log('Created Address : ', JSON.stringify(response));
                    this.close({
                        newAddress: response
                    })
                }
            })
            .catch(error => {
                console.error(error);
            });
    }

    validateAddressFields() {
        const addressInputs = this.template.querySelectorAll("lightning-input");
        let reportValidation = false;
        const phoneRegex = /^\+91\s[6-9]\d{9}$/;

        addressInputs.forEach(item => {
            this.address[item.name] = item.value;

            if (!item.value) {
                item.setCustomValidity(`${item.label} is required !`);
                reportValidation = true;
            } else {
                item.setCustomValidity("");
                if (item.name == "phoneNumber" && !phoneRegex.test(item.value)) {
                    item.setCustomValidity(`Enter a valid phone number in +91 XXXXXXXXXX format`);
                    reportValidation = true;
                }
            }
            item.reportValidity();
        });

        this.address.userId = this.userId;
        console.log('Address : ', JSON.stringify(this.address));
        return reportValidation;
    }

    validateAreaField() {
        const areaField = this.template.querySelector("c-places-auto-complete");
        if (areaField) {
            return areaField.validateInput();
        }
        return false;
    }

    updateAddressFields(event) {
        console.log('Inside Event Handler');
        console.log('Event Details : ', JSON.stringify(event.detail));
        this.template.querySelector(`[data-id="state"]`).value = event.detail.state;
        this.template.querySelector(`[data-id="city"]`).value = event.detail.city;
        this.template.querySelector(`[data-id="zipcode"]`).value = event.detail.zipcode;
        this.address.country = event.detail.country;
        this.address.area = event.detail.area;
    }
}