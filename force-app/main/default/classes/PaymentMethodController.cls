public with sharing class PaymentMethodController {

    @AuraEnabled
    public static CustomApiResponse createPaymentLinks(String requestBody){
        try {
            Http http = new Http();
            HttpRequest request = new HttpRequest();
            request.setEndpoint( 'callout:razorpay'+ '/payment_links');
            request.setMethod('POST');
            request.setHeader('Content-Type', 'application/json');
            request.setBody(requestBody);

            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return  new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            System.debug('Error : ' + response.getBody());
            throw new AuraHandledException('Please contact your admin !!');

        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled(cacheable=true)
    public static CustomApiResponse getAllPaymentMethods(String userId){
        try {
            Http http = new Http();
            HttpRequest request = createRequestBody('GET', '/payment-method');
            HttpResponse response = http.send(request);
            if(response.getStatusCode() == 200){
                return new CustomApiResponse(response.getStatusCode(), response.getBody());
            }
            throw new AuraHandledException('Please Contact your system admin !!');
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }



    public static HttpRequest createRequestBody(String methodName, String additionalUrlString){
        HttpRequest request = new HttpRequest();
        request.setEndpoint('callout:e_commerce' + additionalUrlString);
        request.setMethod(methodName);
        return request;
    }
}