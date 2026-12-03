async function main() {
    if (!actor) {
        ui.notifications.warn("Select a token first.");
        return;
    }
    ui.notifications.info(`Hello from ${actor.name}`);
}

void main();