import { ROUTE_CONFIG } from "@/config/navigation";

function getBreadcrumb(routeId: string) : Array<{title: string, href: string}> {
    const result = [];
    let currentId: string | undefined = routeId;

    while (currentId) {
        const route = ROUTE_CONFIG.find(
            item => item.id === currentId
        );

        if (!route) break;

        result.unshift({
            title: route.title,
            href: route.href,
        });

        currentId = "parentId" in route
            ? route.parentId as string
            : undefined;
    }
    return result;
}

export { getBreadcrumb }