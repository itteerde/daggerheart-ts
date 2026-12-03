async function main() {
    if (!actor) {
        ui.notifications.warn("Select a token first.");
        return;
    }
    ui.notifications.info(`Hello from ${actor.name}`);
}

main().catch((err) => {
    console.error(err);
    ui.notifications.error("Macro failed, see console (F12).");
});