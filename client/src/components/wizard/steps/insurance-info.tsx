import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface InsuranceInfoProps {
  form: UseFormReturn<any>;
}

export default function InsuranceInfo({ form }: InsuranceInfoProps) {
  return (
    <>
      <FormField
        control={form.control}
        name="ownInsurance"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Ihre KFZ-Versicherung
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="Name Ihrer Versicherung"
                className="w-full rounded-md shadow-sm py-2 px-3 bg-white"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="ownPolicyNumber"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Ihre Versicherungsnummer (falls bekannt)
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="Optional"
                className="w-full rounded-md shadow-sm py-2 px-3 bg-white"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="opponentInsurance"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Versicherung des Unfallgegners (falls bekannt)
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="Optional"
                className="w-full rounded-md shadow-sm py-2 px-3 bg-white"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="policeReport"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel className="text-sm font-medium text-slate-700">
              Wurde ein Polizeibericht aufgenommen?
            </FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                defaultValue={field.value}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="yes"
                    id="police-yes"
                    className="text-primary"
                  />
                  <Label htmlFor="police-yes" className="text-slate-700">
                    Ja
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="no"
                    id="police-no"
                    className="text-primary"
                  />
                  <Label htmlFor="police-no" className="text-slate-700">
                    Nein
                  </Label>
                </div>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
