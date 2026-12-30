import { cn } from "../cores/cn_core";
import type { AlertType } from "./popup_model";

export default function Alert(props: AlertType) {
    return (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 flex justify-center w-auto">
            <div 
                className={cn(
                    "bg-white border-black flex justify-center items-center", 
                    "border rounded-lg p-4 shadow-2xl animate-fade-in min-w-75 max-w-[90vw]"
                )}>
                <div className="font-medium text-gray-700 text-xl text-center">
                    {props.message}
                </div>
            </div>
        </div>
    );
}