import { useRef } from "react";
import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ImageIcon, XIcon } from "lucide-react";

interface PhotosProps {
  form: UseFormReturn<any>;
  uploadedFiles: File[];
  setUploadedFiles: (files: File[]) => void;
}

export default function Photos({ form, uploadedFiles, setUploadedFiles }: PhotosProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const fileArray = Array.from(e.target.files);
      setUploadedFiles([...uploadedFiles, ...fileArray]);
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...uploadedFiles];
    newFiles.splice(index, 1);
    setUploadedFiles(newFiles);
  };

  return (
    <>
      <div className="mb-6">
        <FormLabel className="block text-sm font-medium text-slate-700 mb-3">
          Fotos hochladen (optional)
        </FormLabel>
        <FormDescription className="text-sm text-slate-500 mb-4">
          Fotos können helfen, Ihren Fall besser zu bewerten. Laden Sie Bilder vom Unfallort, den Fahrzeugen oder den Schäden hoch.
        </FormDescription>
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
          <div className="mb-4">
            <ImageIcon className="mx-auto h-12 w-12 text-slate-400" />
          </div>
          <div className="flex text-sm justify-center">
            <Button
              type="button"
              variant="ghost"
              onClick={() => fileInputRef.current?.click()}
              className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary/80"
            >
              Fotos auswählen
              <input
                ref={fileInputRef}
                id="file-upload"
                name="file-upload"
                type="file"
                className="sr-only"
                multiple
                accept="image/*"
                onChange={handleFileChange}
              />
            </Button>
          </div>
          <p className="text-xs text-slate-500 mt-2">PNG, JPG, GIF bis zu 10MB</p>
        </div>

        {uploadedFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            <Label className="text-sm font-medium">Hochgeladene Dateien:</Label>
            <ul className="space-y-2">
              {uploadedFiles.map((file, index) => (
                <li key={index} className="flex items-center justify-between bg-slate-50 p-2 rounded-md">
                  <span className="text-sm truncate max-w-[80%]">{file.name}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                    className="h-8 w-8 p-0"
                  >
                    <XIcon className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <FormField
        control={form.control}
        name="dataConsent"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
            <FormControl>
              <Checkbox
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            </FormControl>
            <div className="space-y-1 leading-none">
              <FormLabel className="text-sm text-slate-700">
                Ich stimme zu, dass meine Daten gemäß der{" "}
                <a href="#" className="text-primary hover:underline">
                  Datenschutzerklärung
                </a>{" "}
                verarbeitet werden, um meine Anfrage zu bearbeiten.
              </FormLabel>
              <FormMessage />
            </div>
          </FormItem>
        )}
      />
    </>
  );
}
