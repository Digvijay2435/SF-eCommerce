public with sharing class RazorpayGatewayController {
    
    @AuraEnabled
    public static CustomApiResponse createOrder(String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('POST', '/create-order', requestBody);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please Contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse verifyPayment(String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('POST', '/verify-payment', requestBody);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please Contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse logOrderInLocalSystem(String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('POST', '/order', requestBody);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 201){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }

            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CustomApiResponse getOrders(String userId){
        try {
            Http http = new Http();
            HttpRequest request = HttpRequestUtlity.createRequest('GET', '/order/'+userId, null);
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }

            throw new AuraHandledException('Please contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }
}