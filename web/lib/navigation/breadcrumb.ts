import { ROUTE_CONFIG } from "@/config/navigation";

export type BreadcrumbItem = {
    title: string;
    href: string;
};

function resolveHref(template: string, pathParams?: Record<string, string>): string {
    if (!pathParams) {
        return template;
    }
    return Object.entries(pathParams).reduce(
        (href, [key, value]) => href.replace(`[${key}]`, encodeURIComponent(value)),
        template,
    );
}

export function getBreadcrumb(
    routeId: string,
    pathParams?: Record<string, string>,
): BreadcrumbItem[] {
    const result: BreadcrumbItem[] = [];
    let currentId: string | undefined = routeId;

    while (currentId) {
        const route = ROUTE_CONFIG.find((item) => item.id === currentId);

        if (!route) {
            break;
        }

        result.unshift({
            title: route.title,
            href: resolveHref(route.href, pathParams),
        });

        currentId = "parentId" in route ? (route.parentId as string) : undefined;
    }
    return result;
}