#!/usr/bin/env bash

endpoints=(
    'login'
    'logout'
    'follow'
    'unfollow'
    'getfolloweescount'
    'getfollowerscount'
    'getisfollowerstatus'
    'getuser'
    'loadmorefeeditems'
    'loadmorefollowees'
    'loadmorefollowers'
    'loadmorestoryitems'
    'poststatus'
    'register'
)

rest_api_id=nipw954vrf

for endpoint in "${endpoints[@]}"; do
    resource_id=$(aws apigateway get-resources --rest-api-id $rest_api_id --query "items[?path=='/service/$endpoint'].id" --output text)

    echo "Updating $endpoint..."

#    aws apigateway put-method-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 401 \
#        --response-models '{"application/json": "Error"}'
#
#    aws apigateway put-method-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 404 \
#        --response-models '{"application/json": "Error"}'
#
#    aws apigateway put-method-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 409 \
#        --response-models '{"application/json": "Error"}'
#
#    aws apigateway put-integration-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 401 \
#        --selection-pattern "^\[Unauthorized\].*"
#
#    aws apigateway put-integration-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 404 \
#        --selection-pattern "^\[Not Found\].*"
#
#    aws apigateway put-integration-response \
#          --rest-api-id "$rest_api_id" \
#          --resource-id "$resource_id" \
#          --http-method POST \
#          --status-code 409 \
#          --selection-pattern "^\[Conflict\].*"

    for sc in 200 400 401 404 409 500; do
        aws apigateway update-method-response \
            --rest-api-id "$rest_api_id" \
            --resource-id "$resource_id" \
            --http-method POST \
            --status-code $sc \
            --patch-operations op="add",path="/responseParameters/method.response.header.Access-Control-Allow-Origin",value="true"

        aws apigateway update-integration-response \
            --rest-api-id "$rest_api_id" \
            --resource-id "$resource_id" \
            --http-method POST \
            --status-code $sc \
            --patch-operations op='add',path='/responseParameters/method.response.header.Access-Control-Allow-Origin',value='"'"'*'"'"'
    done

#    aws apigateway update-integration-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 401 \
#        --selection-pattern "^\[Unauthorized\].*"
#
#    aws apigateway update-integration-response \
#        --rest-api-id "$rest_api_id" \
#        --resource-id "$resource_id" \
#        --http-method POST \
#        --status-code 404 \
#        --selection-pattern "^\[Not Found\].*"
#
#    aws apigateway update-integration-response \
#          --rest-api-id "$rest_api_id" \
#          --resource-id "$resource_id" \
#          --http-method POST \
#          --status-code 409 \
#          --selection-pattern "^\[Conflict\].*"
done
