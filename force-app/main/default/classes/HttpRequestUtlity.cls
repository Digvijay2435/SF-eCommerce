public with sharing class HttpRequestUtlity {
    public static HttpRequest createRequest(String methodName, String additionalUrlString, String requestBody){
        HttpRequest request = new HttpRequest();
        request.setEndpoint('callout:e_commerce' + additionalUrlString);
        request.setMethod(methodName);
        if((methodName == 'POST' || methodName == 'PUT' || methodName == 'PATCH') && String.isNotBlank(requestBody)){
            request.setHeader('Content-Type', 'application/json; charset=utf-8');
            request.setBody(requestBody);       
        }
        return request;
    }
}