#!/usr/bin/env bash

# Check for required commands
if ! command -v aws &> /dev/null || ! command -v jq &> /dev/null; then
    echo "Error: This script requires 'aws' and 'jq' commands. Please install them."
    exit 1
fi

# Get the Event Source Mapping UUID reliably
uuid=$(aws lambda list-event-source-mappings --function-name "tweeter_postupdatefeedmessages" \
           --query 'EventSourceMappings[?contains(EventSourceArn, `:sqs`)].UUID' \
           --output text)

# Handle potential errors and empty UUID
if [ $? -ne 0 ] || [ -z "$uuid" ]; then
    echo "Error: Could not retrieve Event Source Mapping UUID. Check function name and permissions."
fi

# Disable the SQS trigger
aws lambda delete-event-source-mapping --uuid "$uuid"

uuid=$(aws lambda list-event-source-mappings --function-name "tweeter_updatefeeds" \
           --query 'EventSourceMappings[?contains(EventSourceArn, `:sqs`)].UUID' \
           --output text)

# Handle potential errors and empty UUID
if [ $? -ne 0 ] || [ -z "$uuid" ]; then
    echo "Error: Could not retrieve Event Source Mapping UUID. Check function name and permissions."
fi

# Disable the SQS trigger
aws lambda delete-event-source-mapping --uuid "$uuid"

echo "SQS trigger with UUID $uuid deleted successfully."