import { useState, useCallback, useRef, useMemo } from "react";
import { StepperInfo } from "@/components/ui/Stepper";

const initialStepperInfo = [{
    id: "step1",
    title: "파일 업로드",
    isActive: true,
    isDone: false,
}, {
    id: "step2",
    title: "컬럼 매핑",
    isActive: false,
    isDone: false,
}, {
    id: "step3",
    title: "데이터 검증",
    isActive: false,
    isDone: false,
}, {
    id: "step4",
    title: "적용 결과 확인",
    isActive: false,
    isDone: false,
}]

export const useImportNavigation = () => {    
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [maxUnlockedStepIndex, setMaxUnlockedStepIndex] = useState(0);
    const [advancing , setAdvancing] = useState(false);
    const advancingRef = useRef(false);
    
    const isStepperNavigationLocked = currentStepIndex >= 3;
    
    const [stepDefinitions] = useState(() =>
        initialStepperInfo.map(({ id, title }) => ({ id, title })),
    );

    const stepperInfo = useMemo((): StepperInfo[] => {
        return stepDefinitions.map((step, index) => ({
            ...step,
            isActive:
                !isStepperNavigationLocked && index <= maxUnlockedStepIndex,
            isDone: index < maxUnlockedStepIndex,
        }));
    }, [stepDefinitions, maxUnlockedStepIndex, isStepperNavigationLocked]);

    const movePrevStep = useCallback(() => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex(prev => prev - 1);
        }
    }, [currentStepIndex]);

    const moveNextStep = useCallback(async (action: () => Promise<boolean>) => {
        if(advancingRef.current) {
            return;
        }
        advancingRef.current = true;
        setAdvancing(true);

        try {
            const ok = await action();
            if(!ok) return;
            
            const completed = currentStepIndex;
            setCurrentStepIndex(completed + 1);
            setMaxUnlockedStepIndex((prev) => Math.max(prev, completed + 1));
        } finally {
            advancingRef.current = false;
            setAdvancing(false);
        }
    }, [currentStepIndex]);

    const moveToStep = useCallback((stepIndex: number) => {
        if (currentStepIndex >= 3) {
            return;
        }
        if (stepIndex <= maxUnlockedStepIndex) {
            setCurrentStepIndex(stepIndex);
        }
    }, [maxUnlockedStepIndex, currentStepIndex]);

    const clampToStep = useCallback((stepIndex: number) => {
        setMaxUnlockedStepIndex(stepIndex);
        setCurrentStepIndex((cur) => Math.min(cur, stepIndex));
    }, []);

    return {
        stepperInfo,
        currentStepIndex,
        maxUnlockedStepIndex,
        advancing,
        clampToStep,
        movePrevStep,
        moveNextStep,
        moveToStep,
    }
}