import { LightningElement, track } from 'lwc';
import { handleError } from 'c/errorHandling';
import getUserDetailsById from '@salesforce/apex/UserController.getUserDetailsById';
import updateUserDetails from '@salesforce/apex/UserController.updateUserDetails';

export default class ECommercePersonalInfo extends LightningElement {

    @track user;
    isRendered = false;

    connectedCallback(){
        this.getUserId();
    }

    renderedCallback(){
        if(!this.isRendered && this.user){
            this.template.querySelector(`[data-id="${this.user?.gender}"]`).checked = true;
            this.isRendered = true;
        }
    }

    getUserId() {
        const userInfo = sessionStorage.getItem('ecommerce-userinfo');
        if (userInfo) {
            const userId = JSON.parse(userInfo)?.userId;
            this.getUserDetails(userId);
        } 
    }

    getUserDetails(userId){
        getUserDetailsById({userId : userId})
        .then(result => {
            if(result.statusCode === 200){
                this.user = JSON.parse(result.responseBody).data;
            }
        })
        .catch(error => {
            console.error(error);
        })
    }

    onGenderUpdate(event){
        const dataId = event.target.dataset.id;
        this.template.querySelectorAll(".gender").forEach(gender => {
            if(gender !== event.target){
                gender.checked = false;
            }
        });
        event.target.checked = true;
        this.user.gender = dataId;
    }

    onEdit(event){
        
        event.target.style.display = "none";

        this.template.querySelectorAll(`input[type="text"]`).forEach(input => {
            input.disabled = false;
        });

        this.template.querySelectorAll(".gender").forEach(gender => {
            gender.disabled = false;
        });


        this.template.querySelectorAll(".save_n_cancel").forEach( button => {
            button.style.display = "block";
        });

    }

    onCancel(){
        this.template.querySelectorAll(`input[type="text"]`).forEach(input => {
            input.disabled = true;
        });

        this.template.querySelectorAll(".gender").forEach(gender => {
            gender.disabled = true;
        });

        this.template.querySelectorAll(".edit").forEach( button => {
            button.style.display = "block";
        });

        this.template.querySelectorAll(".save_n_cancel").forEach( button => {
            button.style.display = "none";
        });
    }

    onSave(){

        const reportValidation = this.validateInputs();

        if (reportValidation){
            return;
        }

        this.onCancel();

        console.log('User : ', JSON.stringify(this.user));
        updateUserDetails({userId : this.user._id, requestBody : JSON.stringify(this.user)})
        .then(result => {
            if(result.statusCode === 200){
                const response = JSON.parse(result.responseBody);
                this.user = response.data;
            }    
        }).catch(error => {
            const errorMessage = handleError(error);
            console.log(errorMessage);
        });
    }

    validateInputs() {
        let inputs = this.template.querySelectorAll(`input[type="text"]`);
        let reportValidation = false;
        const phoneRegex = /^\+91\s[6-9]\d{9}$/;

        inputs.forEach(item => {
            this.user[item.dataset.id] = item.value;

            if (!item.value) {
                item.setCustomValidity(`${item.dataset.id} is required !`);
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
        return reportValidation;
    }

}