import React, { useState } from 'react';
import { ReportData, Attachment } from '../types';
import { SparklesIcon, DocumentMagnifyingGlassIcon, ArrowDownTrayIcon } from './icons';
import { generateReportSummary } from '../services/geminiService';

// Declaração para informar ao TypeScript sobre a biblioteca global html2pdf
declare const html2pdf: any;

interface ReportPreviewProps {
    data: ReportData;
    attachments: Attachment[];
}

const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`mb-4 break-inside-avoid ${className}`}>
        <h3 className="text-base font-bold text-gray-800 dark:text-gray-300 border-b-2 border-gray-300 dark:border-gray-600 pb-1 mb-2 uppercase tracking-wider print:text-black print:border-gray-300">{title}</h3>
        <div className="text-sm text-gray-700 dark:text-gray-400 whitespace-pre-wrap print:text-gray-900">{children}</div>
    </div>
);

export const ReportPreview: React.FC<ReportPreviewProps> = ({ data, attachments }) => {
    const [summary, setSummary] = useState('');
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    const [isPdfLoading, setIsPdfLoading] = useState(false);
    
    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString + 'T00:00:00'); // Assume fuso horário local
        return date.toLocaleDateString('pt-BR');
    };

    const handleGenerateSummary = async () => {
        setIsSummaryLoading(true);
        const contentToSummarize = [
            `História: ${data.history}`,
            `Exame Psíquico: ${data.examination}`,
            `Diagnóstico: ${data.diagnosis}`,
            `Conclusão: ${data.conclusion}`,
        ].join('\n\n');
        
        const generatedSummary = await generateReportSummary(contentToSummarize);
        setSummary(generatedSummary);
        setIsSummaryLoading(false);
    };

    const handleExportPdf = () => {
        setIsPdfLoading(true);
        const source = document.getElementById('report-to-print');
        if (!source) {
            setIsPdfLoading(false);
            return;
        }

        const opt = {
            margin: [15, 15, 15, 15], // 1.5cm margins
            filename: `laudo_${data.patientName.replace(/\s+/g, '_') || 'paciente'}.pdf`,
            image: { type: 'jpeg', quality: 0.95 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                logging: false,
                scrollY: -window.scrollY,
                windowWidth: document.documentElement.offsetWidth,
                windowHeight: document.documentElement.offsetHeight
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: ['css', 'avoid-all'] }
        };

        html2pdf().from(source.cloneNode(true)).set(opt).save().then(() => {
            setIsPdfLoading(false);
        }).catch((err: any) => {
            console.error("Erro ao exportar para PDF:", err);
            setIsPdfLoading(false);
        });
    };

    const isReportEmpty = () => {
        return !data.patientName && !data.history && !data.examination && !data.diagnosis && !data.doctorName;
    };

    if (isReportEmpty()) {
        return (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg h-full flex flex-col items-center justify-center text-center">
                 <DocumentMagnifyingGlassIcon className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-200">Pré-visualização do Laudo</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">O laudo gerado aparecerá aqui conforme você preenche os campos do formulário.</p>
            </div>
        );
    }

    return (
        <div className="relative">
            <div id="report-to-print" className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg print:shadow-none print:p-0">
                <div className="flex justify-between items-start mb-8">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-200 print:text-black">LAUDO PSIQUIÁTRICO</h2>
                    <button
                        onClick={handleGenerateSummary}
                        disabled={isSummaryLoading}
                        className="print:hidden -mt-2 -mr-2 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors"
                        title="Gerar um resumo do laudo com IA"
                    >
                       {isSummaryLoading ? (
                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                       ) : (
                            <SparklesIcon className="w-4 h-4 mr-1.5" />
                       )}
                    </button>
                </div>
                
                {summary && <Section title="Resumo do Laudo (IA)">{summary}</Section>}

                <Section title="Identificação do Paciente">
                    <p><strong>Nome:</strong> {data.patientName || 'Não informado'}</p>
                    <p><strong>Data de Nascimento:</strong> {formatDate(data.patientDob) || 'Não informado'}</p>
                    <p><strong>CPF:</strong> {data.patientCpf || 'Não informado'}</p>
                </Section>
                
                {data.requester && <Section title="Solicitante">{data.requester}</Section>}
                
                <Section title="História Clínica / Anamnese">{data.history || 'Não informado'}</Section>
                <Section title="Exame Psíquico">{data.examination || 'Não informado'}</Section>
                <Section title="Exames Complementares">{data.supplementaryExams || 'Não informado'}</Section>
                
                <Section title="Hipótese Diagnóstica">
                    <p>{data.diagnosis || 'Não informado'}</p>
                    <p><strong>CID-10:</strong> {data.cid10 || 'Não informado'}</p>
                </Section>
                
                <Section title="Prognóstico">{data.prognosis || 'Não informado'}</Section>
                <Section title="Tratamento e Recomendações">{data.treatment || 'Não informado'}</Section>
                <Section title="Conclusão">{data.conclusion || 'Não informado'}</Section>

                {attachments.length > 0 && (
                     <Section title="Anexos" className="break-before-auto">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {attachments.map((att, index) => (
                                <div key={index} className="break-inside-avoid">
                                    {att.file.type.startsWith('image/') ? (
                                        <img src={att.previewUrl} alt={att.file.name} className="w-full h-auto object-cover rounded-md border dark:border-gray-600 print:border-gray-300" />
                                    ) : (
                                        <div className="p-2 border dark:border-gray-600 rounded-md text-center bg-gray-50 dark:bg-gray-700 text-xs print:border-gray-300 print:bg-gray-50">
                                            <p className="font-bold dark:text-gray-300 print:text-black">Documento</p>
                                            <p className="truncate dark:text-gray-400 print:text-gray-600">{att.file.name}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </Section>
                )}


                <div className="mt-16 text-center break-inside-avoid">
                    <p className="text-gray-700 dark:text-gray-400 print:text-gray-700">_________________________________________</p>
                    <p className="font-bold text-gray-900 dark:text-gray-200 print:text-black">{data.doctorName || 'Nome do Médico'}</p>
                    <p className="text-gray-700 dark:text-gray-400 print:text-gray-700">CRM: {data.crm || 'CRM'}</p>
                </div>

                <div className="mt-8 text-center text-sm text-gray-700 dark:text-gray-400 print:text-gray-700">
                    <p>{data.city || 'Cidade'}, {formatDate(data.date) || 'Data'}</p>
                </div>
            </div>

            <button
                onClick={handleExportPdf}
                disabled={isPdfLoading}
                className="print:hidden fixed bottom-8 right-8 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform hover:scale-110 disabled:bg-indigo-400 disabled:cursor-wait"
                title="Exportar para PDF"
            >
                {isPdfLoading ? (
                    <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : (
                    <ArrowDownTrayIcon className="w-6 h-6" />
                )}
            </button>
        </div>
    );
};