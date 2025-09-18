import React, { useCallback } from 'react';
import { Attachment } from '../types';
import { UploadIcon, FileIcon, TrashIcon } from './icons';

interface FileUploadProps {
    attachments: Attachment[];
    setAttachments: React.Dispatch<React.SetStateAction<Attachment[]>>;
}

export const FileUpload: React.FC<FileUploadProps> = ({ attachments, setAttachments }) => {

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const newFiles = Array.from(event.target.files);
            const newAttachments: Attachment[] = [];

            newFiles.forEach(file => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    newAttachments.push({ file, previewUrl: e.target?.result as string });
                    if (newAttachments.length === newFiles.length) {
                        setAttachments(prev => [...prev, ...newAttachments]);
                    }
                };
                reader.readAsDataURL(file);
            });
        }
    };
    
    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="mt-1">
            <label 
                htmlFor="file-upload" 
                className="relative cursor-pointer bg-white dark:bg-gray-700 rounded-md font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
            >
                <div className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-lg hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors">
                    <UploadIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                    <span className="mt-2 text-sm text-gray-600 dark:text-gray-400">Anexar fotos ou documentos</span>
                    <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, PDF até 10MB</p>
                </div>
                <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple onChange={handleFileChange} />
            </label>

            {attachments.length > 0 && (
                <div className="mt-4">
                    <h4 className="font-medium text-gray-700 dark:text-gray-300">Anexos:</h4>
                    <ul className="mt-2 space-y-2">
                        {attachments.map((att, index) => (
                            <li key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md">
                                <div className="flex items-center space-x-3">
                                    {att.file.type.startsWith('image/') ? (
                                        <img src={att.previewUrl} alt={att.file.name} className="w-10 h-10 object-cover rounded-md"/>
                                    ) : (
                                        <FileIcon className="w-10 h-10 text-gray-400 dark:text-gray-500"/>
                                    )}
                                    <div className="text-sm">
                                        <p className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-xs">{att.file.name}</p>
                                        <p className="text-gray-500 dark:text-gray-400">{(att.file.size / 1024 / 1024).toFixed(2)} MB</p>
                                    </div>
                                </div>
                                <button onClick={() => removeAttachment(index)} className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-full transition-colors">
                                    <TrashIcon className="w-5 h-5"/>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};