const routes=['intake-deliverers','material-intakes','service-orders','waste-list','collection-requests','extra-collection-orders','create-waste','edit-waste'];
export const isCollectionPage=pathname=>routes.includes(pathname.split('/').filter(Boolean)[0]);
