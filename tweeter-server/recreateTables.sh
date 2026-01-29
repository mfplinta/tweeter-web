#!/usr/bin/env bash

set -e

TABLES='
feed
'

for table in $TABLES;
do
aws dynamodb describe-table --table-name "$table" | jq '.Table | del(.TableId, .TableClassSummary, .TableArn, .ItemCount, .TableSizeBytes, .CreationDateTime, .TableStatus, .ProvisionedThroughput.NumberOfDecreasesToday, .ProvisionedThroughput.LastIncreaseDateTime, .ProvisionedThroughput.LastDecreaseDateTime, .GlobalSecondaryIndexes[0].ProvisionedThroughput.NumberOfDecreasesToday, .GlobalSecondaryIndexes[0].ProvisionedThroughput.LastIncreaseDateTime, .GlobalSecondaryIndexes[0].ProvisionedThroughput.LastDecreaseDateTime, .GlobalSecondaryIndexes[0].IndexStatus, .GlobalSecondaryIndexes[0].IndexSizeBytes, .GlobalSecondaryIndexes[0].ItemCount, .GlobalSecondaryIndexes[0].IndexArn)' > "$table"-table-description.json


echo "Deleting table $table..."
aws dynamodb delete-table --table-name "$table" 1>>/dev/null
echo "Deleted!"
for i in {5..1}; do
  echo "$i"
  sleep 1
done
echo "Recreating table $table..."
aws dynamodb create-table --cli-input-json file://"$table"-table-description.json 1>>/dev/null
printf "Recreated!\n\n"
rm "$table"-table-description.json
done