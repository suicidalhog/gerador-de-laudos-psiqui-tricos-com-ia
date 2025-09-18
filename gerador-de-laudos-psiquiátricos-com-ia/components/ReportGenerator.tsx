import React, { useState, useEffect, useCallback } from 'react';
import { ReportData, Attachment } from '../types';
import { ReportForm } from './ReportForm';
import { ReportPreview } from './ReportPreview';

const REPORT_DATA_STORAGE_KEY = 'psych-report-data';

const ReportGenerator: React.FC = () => {
    const getInitialDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const initialReportData: ReportData = {
        patientName: '',
        patientDob: '',
        patientCpf: '',
        requester: '',
        history: '',
        examination: '',
        supplementaryExams: '',
        diagnosis: '',
        cid10: '',
        prognosis: '',
        treatment: '',
        conclusion: '',
        doctorName: '',
        crm: '',
        city: '',
        date: getInitialDate(),
    };
    
    const loadInitialData = (): ReportData => {
        try {
            const savedData = localStorage.getItem(REPORT_DATA_STORAGE_KEY);
            if (savedData) {
                const parsedData = JSON.parse(savedData);
                // Ensure date is not lost if user clears it
                if (!parsedData.date) {
                    parsedData.date = getInitialDate();
                }
                return { ...initialReportData, ...parsedData };
            }
        } catch (error) {
            console.error("Failed to parse report data from localStorage", error);
        }
        return initialReportData;
    };


    const [reportData, setReportData] = useState<ReportData>(loadInitialData);
    const [attachments, setAttachments] = useState<Attachment[]>([]);

    useEffect(() => {
        try {
            const dataToSave = JSON.stringify(reportData);
            localStorage.setItem(REPORT_DATA_STORAGE_KEY, dataToSave);
        } catch (error) {
            console.error("Failed to save report data to localStorage", error);
        }
    }, [reportData]);

    const resetForm = useCallback(() => {
        setReportData(initialReportData);
        setAttachments([]);
        localStorage.removeItem(REPORT_DATA_STORAGE_KEY);
    }, []);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-8">
            <ReportForm 
                reportData={reportData} 
                setReportData={setReportData}
                attachments={attachments}
                setAttachments={setAttachments}
                resetForm={resetForm}
            />
            <ReportPreview 
                data={reportData} 
                attachments={attachments} 
            />
        </div>
    );
};

export default ReportGenerator;