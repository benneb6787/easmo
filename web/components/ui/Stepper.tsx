import { Fragment } from "react";
import { CheckIcon } from "lucide-react";

export type StepperInfo = {
    id: string;
    title: string;
    isDone: boolean;
    isActive: boolean;
}

type StepperProps = {
    stepperInfo: StepperInfo[];
    currentStepIndex: number;
    handleStepClick: (index: number) => void;
}

export default function Stepper({ 
    stepperInfo, 
    currentStepIndex, 
    handleStepClick 
}: StepperProps) {
    return (
        <>
            {
                stepperInfo.map((step, index) => (
                    <Fragment key={step.id}>
                        <div key={step.id} 
                            className={[
                                "flex flex-row items-center gap-2 whitespace-nowrap",
                                step.isActive ? "cursor-pointer" : "pointer-events-none cursor-default",
                            ].join(" ")}
                            onClick={() => handleStepClick(index)}
                        >
                            <div 
                                className={[
                                    "w-6 h-6 rounded-full flex items-center justify-center",
                                    index <= currentStepIndex ? "bg-primary text-primary-foreground" : "bg-secondary-hover text-secondary-foreground",
                                ].join(" ")}
                            >
                                {
                                    step.isDone && index < currentStepIndex ? (
                                        <CheckIcon className="w-4 h-4" />
                                    ) : (
                                        <span className="text-sm font-medium">{index + 1}</span>
                                    )
                                }
                            </div>
                            <div className="text-sm font-medium">{step.title}</div>
                        </div>
                        {
                            index < stepperInfo.length - 1 && (
                                <div className="w-4 h-0.5 bg-secondary-hover" />
                            )
                        }
                    </Fragment>
                ))
            }
        </>
    )
}