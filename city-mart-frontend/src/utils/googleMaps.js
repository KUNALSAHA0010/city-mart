
export const openGoogleMaps = (store) => {
  if (!store) return;

  let destination = "";

  if (
    store.latitude != null &&
    store.longitude != null
  ) {
    destination = `${store.latitude},${store.longitude}`;
  } else {
    destination = [
      store.storeName,
      store.address,
      store.city,
      store.state,
      store.postalCode
    ]
      .filter(Boolean)
      .join(", ");
  }

  if (!destination) {
    alert("Store location is not available.");
    return;
  }

  const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;

  window.open(url, "_blank", "noopener,noreferrer");
};
