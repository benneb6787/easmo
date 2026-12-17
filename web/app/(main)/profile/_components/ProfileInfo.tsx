
import { WorkspaceRoleLabel } from "@/types/Membership";
import { PermisionInfo, PermisionLabel } from "@/types/Permision";
import { getAuthMe } from "@/lib/api/auth";
import Separator from "@/components/ui/Separator";
import { CheckIcon } from "lucide-react";
import { notFound } from "next/navigation";

export default async function ProfileInfo() {
    const response = await getAuthMe();
    if(!response.ok) {
        return notFound();
    }

    const data = response.data;
    const { user, workspace, membership, permissions } = data;

    if(!user || !membership || !workspace || !permissions) {
        return null;
    }
    
    const { name, email } = user;
    const { role } = membership;
    const { companyName } = {
        companyName: workspace.name,
    };

    let permissionLength = Object.entries(permissions).filter(([key, value]) => value).length;
    return (
        <div className="flex flex-col gap-4 cursor-default">
            <div className="flex flex-col gap-2">
                <div className="text-lg font-bold">개인 정보</div>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-row gap-2">
                        <div className="text-sm font-bold">이름</div>
                        <div className="text-sm">{name}</div>
                    </div>
                    <div className="flex flex-row gap-2">
                        <div className="text-sm font-bold">이메일</div>
                        <div className="text-sm">{email}</div>
                    </div>
                    <div className="flex flex-row gap-2">
                        <div className="text-sm font-bold">역할</div>
                        <div className="text-sm">{WorkspaceRoleLabel[role]}</div>
                    </div>
                </div>
            </div>
            <Separator />
            <div className="flex flex-col gap-2">
                <div className="text-lg font-bold">회사 정보</div>
                <div className="flex flex-col gap-2">
                    <div className="flex flex-row gap-2">
                        <div className="text-sm font-bold">회사 이름</div>
                        <div className="text-sm">{companyName}</div>
                    </div>
                </div>
            </div>
            {
                permissionLength > 0 && (
                    <>
                        <Separator />
                        <div className="flex flex-col gap-2">
                            <div className="text-lg font-bold">권한</div>
                            <div className="flex flex-col gap-2">
                                {
                                    Object.entries(permissions).map(([key, value]) => (
                                        value && (
                                            <div key={key} className="flex flex-row gap-2 items-center">
                                                <div className="text-sm font-bold">
                                                    {PermisionLabel[key as keyof PermisionInfo]}
                                                </div>
                                                <div className="text-sm">
                                                    <CheckIcon className="w-4 h-4 text-primary" />
                                                </div>
                                            </div>
                                        )
                                    ))
                                }
                            </div>
                        </div>
                    </>
                )
            }
        </div>
    );
}