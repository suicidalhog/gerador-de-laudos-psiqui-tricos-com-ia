import React, { useState } from 'react';
import { ReportData, Attachment } from '../types';
import { generateReportSection } from '../services/geminiService';
import { FileUpload } from './FileUpload';
import { SparklesIcon, ArrowPathIcon } from './icons';

interface ReportFormProps {
    reportData: ReportData;
    setReportData: React.Dispatch<React.SetStateAction<ReportData>>;
    attachments: Attachment[];
    setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>>;
    resetForm: () => void;
}

const InputField: React.FC<{ 
    label: string; 
    name: keyof ReportData; 
    value: string; 
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; 
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
    type?: string; 
    placeholder?: string;
    error?: string;
    required?: boolean;
}> = 
({ label, name, value, onChange, onBlur, type = 'text', placeholder, error, required }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <input
            type={type}
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            className={`mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 dark:text-gray-200 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
            aria-invalid={!!error}
            aria-describedby={error ? `${name}-error` : undefined}
        />
        {error && <p id={`${name}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
);

const TextAreaWithAI: React.FC<{
    label: string;
    name: keyof ReportData;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    onBlur: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
    rows?: number;
    placeholder?: string;
    updateField: (field: keyof ReportData, value: string) => void;
    error?: string;
}> = ({ label, name, value, onChange, onBlur, rows = 4, placeholder, updateField, error }) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleAIAssist = async () => {
        if (!value.trim()) return;
        setIsLoading(true);
        const prompt = `Com base nas seguintes anotações sobre "${label}", elabore um texto formal e detalhado para um laudo psiquiátrico:\n\n${value}`;
        const generatedText = await generateReportSection(prompt);
        updateField(name, generatedText);
        setIsLoading(false);
    };

    return (
        <div className="relative">
            <div className="flex justify-between items-center">
                <label htmlFor={name} className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
                <button
                    onClick={handleAIAssist}
                    disabled={isLoading || !value.trim()}
                    className="flex items-center text-xs text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 disabled:text-gray-400 dark:disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
                    title="Gerar texto com base nas anotações"
                >
                   {isLoading ? (
                     <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                   ) : (
                    <SparklesIcon className="w-4 h-4 mr-1" />
                   )}
                   <span>{isLoading ? 'Gerando...' : 'Assistente IA'}</span>
                </button>
            </div>
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                rows={rows}
                placeholder={placeholder}
                disabled={isLoading}
                className={`mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900 dark:text-gray-200 transition-colors ${isLoading ? 'animate-pulse bg-gray-50 dark:bg-gray-800' : ''} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-600'}`}
                aria-invalid={!!error}
                aria-describedby={error ? `${name}-error` : undefined}
            />
            {error && <p id={`${name}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
        </div>
    );
};


export const ReportForm: React.FC<ReportFormProps> = ({ reportData, setReportData, attachments, setAttachments, resetForm }) => {
    const [errors, setErrors] = useState<Partial<Record<keyof ReportData, string>>>({});
    
    const validateField = (name: keyof ReportData, value: string) => {
        let error = '';
        const requiredFields: (keyof ReportData)[] = ['patientName', 'doctorName', 'crm'];
        
        if (requiredFields.includes(name) && !value.trim()) {
            error = 'Este campo é obrigatório.';
        }
        
        setErrors(prev => ({ ...prev, [name]: error }));
    };
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target as { name: keyof ReportData, value: string };
        setReportData(prev => ({ ...prev, [name]: value }));
        // Clear error on change
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };
    
    const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target as { name: keyof ReportData, value: string };
        validateField(name, value);
    };

    const updateField = (field: keyof ReportData, value: string) => {
        setReportData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Informações do Laudo</h2>
                <button 
                    onClick={resetForm} 
                    className="flex items-center px-3 py-1 border border-red-500 text-red-500 text-sm font-medium rounded-md hover:bg-red-50 dark:hover:bg-red-500 dark:hover:text-white transition-colors"
                    title="Limpar todos os campos do formulário"
                >
                    <ArrowPathIcon className="w-4 h-4 mr-2"/>
                    Limpar
                </button>
            </div>
            <div className="space-y-6">
                <fieldset className="border dark:border-gray-600 p-4 rounded-md">
                    <legend className="text-lg font-medium text-gray-900 dark:text-gray-200 px-2">Identificação do Paciente</legend>
                    <div className="space-y-4 mt-2">
                        <InputField label="Nome Completo" name="patientName" value={reportData.patientName} onChange={handleChange} onBlur={handleBlur} error={errors.patientName} required />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Data de Nascimento" name="patientDob" value={reportData.patientDob} onChange={handleChange} onBlur={handleBlur} type="date" error={errors.patientDob} />
                            <InputField label="CPF" name="patientCpf" value={reportData.patientCpf} onChange={handleChange} onBlur={handleBlur} placeholder="000.000.000-00" error={errors.patientCpf} />
                        </div>
                    </div>
                </fieldset>

                <InputField label="Solicitante (se aplicável)" name="requester" value={reportData.requester} onChange={handleChange} onBlur={handleBlur} error={errors.requester} />

                <TextAreaWithAI label="História Clínica / Anamnese" name="history" value={reportData.history} onChange={handleChange} onBlur={handleBlur} rows={6} updateField={updateField} placeholder="Insira anotações ou texto completo..." error={errors.history}/>
                <TextAreaWithAI label="Exame Psíquico" name="examination" value={reportData.examination} onChange={handleChange} onBlur={handleBlur} rows={6} updateField={updateField} placeholder="Descreva o estado mental, aparência, atitude..." error={errors.examination} />
                <TextAreaWithAI label="Exames Complementares" name="supplementaryExams" value={reportData.supplementaryExams} onChange={handleChange} onBlur={handleBlur} updateField={updateField} placeholder="Resultados de exames laboratoriais, de imagem..." error={errors.supplementaryExams} />

                <fieldset className="border dark:border-gray-600 p-4 rounded-md">
                    <legend className="text-lg font-medium text-gray-900 dark:text-gray-200 px-2">Diagnóstico</legend>
                    <div className="space-y-4 mt-2">
                        <InputField label="Hipótese(s) Diagnóstica(s)" name="diagnosis" value={reportData.diagnosis} onChange={handleChange} onBlur={handleBlur} error={errors.diagnosis} />
                        <InputField label="CID-10" name="cid10" value={reportData.cid10} onChange={handleChange} onBlur={handleBlur} placeholder="Ex: F32.2" error={errors.cid10} />
                    </div>
                </fieldset>

                 <TextAreaWithAI label="Prognóstico" name="prognosis" value={reportData.prognosis} onChange={handleChange} onBlur={handleBlur} updateField={updateField} error={errors.prognosis}/>
                 <TextAreaWithAI label="Tratamento e Recomendações" name="treatment" value={reportData.treatment} onChange={handleChange} onBlur={handleBlur} updateField={updateField} error={errors.treatment}/>
                 <TextAreaWithAI label="Conclusão" name="conclusion" value={reportData.conclusion} onChange={handleChange} onBlur={handleBlur} updateField={updateField} error={errors.conclusion}/>
                
                <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Anexos</label>
                     <FileUpload attachments={attachments} setAttachments={setAttachments} />
                </div>

                <fieldset className="border dark:border-gray-600 p-4 rounded-md">
                    <legend className="text-lg font-medium text-gray-900 dark:text-gray-200 px-2">Identificação do Profissional</legend>
                    <div className="space-y-4 mt-2">
                        <InputField label="Nome do Médico" name="doctorName" value={reportData.doctorName} onChange={handleChange} onBlur={handleBlur} error={errors.doctorName} required />
                        <InputField label="CRM" name="crm" value={reportData.crm} onChange={handleChange} onBlur={handleBlur} placeholder="000000-SP" error={errors.crm} required />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Cidade" name="city" value={reportData.city} onChange={handleChange} onBlur={handleBlur} error={errors.city} />
                            <InputField label="Data do Laudo" name="date" value={reportData.date} onChange={handleChange} onBlur={handleBlur} type="date" error={errors.date} />
                        </div>
                    </div>
                </fieldset>
            </div>
        </div>
    );
};