#!/usr/bin/env bash

source .server

TABLES='
authToken
feed
story
user'

for table in $TABLES;
do
  (
  aws dynamodb update-table \
        --table-name "$table" \
        --provisioned-throughput ReadCapacityUnits=$1,WriteCapacityUnits=$1 \
        --billing-mode PROVISIONED \
        --region "$REGION" \
        1>>/dev/null
  ) && echo "Set capacity units of '$table' to $1" &
done

table="follow"
(
  aws dynamodb update-table \
        --table-name "$table" \
        --provisioned-throughput ReadCapacityUnits=$1,WriteCapacityUnits=$1 \
        --billing-mode PROVISIONED \
        --region "$REGION" \
        --global-secondary-index-updates \
                 "[
                     {
                         \"Update\": {
                             \"IndexName\": \"followeePartitionIndex\",
                             \"ProvisionedThroughput\": {
                                 \"ReadCapacityUnits\": $1,
                                 \"WriteCapacityUnits\": $1
                             }
                         }
                     }
                 ]" \
        1>>/dev/null
  ) && echo "Set capacity units of '$table' to $1" &

wait