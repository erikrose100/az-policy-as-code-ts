import { DefaultAzureCredential } from "@azure/identity";
import { PolicyClient } from "@azure/arm-policy";
import { ResourceManagementClient } from "@azure/arm-resources";
import { SubscriptionClient } from "@azure/arm-resources-subscriptions";

const credential = new DefaultAzureCredential();
// const policyClient = new PolicyClient(credential);
// const resourceClient = new ResourceManagementClient(credential);
const subscriptionClient = new SubscriptionClient(credential);

async function getSubscriptionIds(
    subscriptionClient: SubscriptionClient,
): Promise<string[]> {
    try {
        const subscriptionIdsFromApi = await getAllSubscriptions(
            subscriptionClient,
        );
        if (subscriptionIdsFromApi) {
            return subscriptionIdsFromApi;
        } else {
            console.error("getAllSubscriptions returned undefined.");
            throw new Error("Could not find subscriptions from API.");
        }
    } catch (err) {
        console.error("Could not find subscriptions:", err);
        throw new Error("Could not find subscriptions");
    }
}

async function getAllSubscriptions(
    subscriptionClient: SubscriptionClient,
): Promise<string[]> {
    const subIDs: string[] = [];
    try {
        const subscriptions = subscriptionClient.subscriptions.list();
        for await (const subscription of subscriptions) {
            console.log(subscription.displayName);
            subIDs.push(subscription.subscriptionId!);
        }
        return subIDs;
    } catch (error) {
        console.error("An error occurred while fetching subscriptions:", error);
        throw error;
    }
}

const subVar: string | null | undefined = process.env.AZ_SUBSCRIPTION_LIST;
let subIDs: string[] | undefined;

if (subVar) {
    subIDs = subVar.split(",");
} else {
    try {
        subIDs = await getSubscriptionIds(subscriptionClient);
    } catch (err) {
        console.error("could not find subs:", err);
        throw ("could not find subs");
    }
}

if (subIDs) {
    subIDs.forEach((id: string) => console.log(id));
} else {
    console.log("could not find subs");
}

const policyClient = new PolicyClient(credential, subIDs[0]);
