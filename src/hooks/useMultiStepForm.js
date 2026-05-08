import { useState } from 'react';

export const useMultiStepForm = (stepsCount, initialData) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(initialData);

  const nextStep = () => {
    if (currentStep < stepsCount) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const updateFormData = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return {
    currentStep,
    setCurrentStep,
    formData,
    setFormData,
    nextStep,
    prevStep,
    updateFormData,
    handleSelectChange,
    handleChange,
    isFirstStep: currentStep === 1,
    isLastStep: currentStep === stepsCount,
  };
};