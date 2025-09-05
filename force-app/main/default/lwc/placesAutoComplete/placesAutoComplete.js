import { api, LightningElement, track } from 'lwc';

export default class PlacesAutoComplete extends LightningElement {
    @track predictions = [];
    suggestedPlaces;
    @api selectedPrediction;
    @api addressId;
    debounceTimer;

    @api validateInput(){
        let inputField = this.template.querySelector('lightning-input');
        let reportValidation = false;
        if(!inputField.value){
            inputField.setCustomValidity(`${inputField.label} is required !`)
            inputField.reportValidity();
            return !reportValidation;
        }
        return reportValidation;
    }

    onAddressSearch(event) {
        const searchQuery = event.target.value;
        this.selectedPrediction = searchQuery;
        console.log('Searh Query : ', searchQuery);

        if (searchQuery.length >= 3) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => {
                this.searchPlaces(searchQuery);
            },2000);
        } else {
            this.predictions = [];
        }
    }

    async searchPlaces(searchQuery) {
        const { AutocompleteSessionToken, AutocompleteSuggestion } =
            await window.google.maps.importLibrary("places");
        let request = {
            input: searchQuery,
            locationRestriction: {
                west: 68.1767,
                north: 35.5087,
                east: 97.3956,
                south: 6.4627,
            },
            origin: { lat: 28.6139, lng: 77.2090 },
            language: "en-In",
            region: "IN",
        };

        const token = new AutocompleteSessionToken();
        request.sessionToken = token;


        const { suggestions } =
            await AutocompleteSuggestion.fetchAutocompleteSuggestions(request);

        this.predictions = suggestions.map(suggestion => suggestion.placePrediction.text.toString());
        this.suggestedPlaces = suggestions;
        console.log('Suggested Places :', JSON.stringify(this.suggestedPlaces));
    }

    async destructureSelectedAddress(selectedValue) {
        const selectedPlace = this.suggestedPlaces.find(suggestion => {
            return suggestion.placePrediction.text.toString() === selectedValue;
        });

        if (selectedPlace) {
            let place = selectedPlace.placePrediction.toPlace();
            await place.fetchFields({
                fields: ["addressComponents"],
            });

            let components = this.extractAddressComponents(place.addressComponents);
            components = { ...components, area: selectedValue, addressId: this.addressId };
            this.dispatchEvent(new CustomEvent("selectedaddress", {
                detail: components,
                bubbles: true
            }));
        }
    }

    extractAddressComponents(addressComponents) {
        let components = {
            state: "",
            city: "",
            zipcode: "",
            country: ""
        };

        if (!addressComponents) {
            return components;
        }

        addressComponents.forEach(component => {
            if(component.types.includes("country")){
                components.country = component.longText;
            }
            if(component.types.includes("administrative_area_level_1")){
                components.state = component.longText;
            }
            if(component.types.includes("locality")){
                components.city = component.longText;
            }
            if(component.types.includes("postal_code")){
                components.zipcode = component.long_name;
            }
        });

        return components;
    }



    onSelectValue(event) {
        this.selectedPrediction = event.currentTarget.dataset.value;
        if (this.selectedPrediction) {
            this.destructureSelectedAddress(this.selectedPrediction);
        }
        this.predictions = [];
    }

}