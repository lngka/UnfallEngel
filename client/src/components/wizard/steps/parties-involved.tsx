import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PartiesInvolvedProps {
  form: UseFormReturn<any>;
}

export default function PartiesInvolved({ form }: PartiesInvolvedProps) {
  return (
    <>
      <FormField
        control={form.control}
        name="userRole"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel className="text-sm font-medium text-slate-700">
              Ihre Rolle im Unfall
            </FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                defaultValue={field.value}
                className="space-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="driver"
                    id="role-driver"
                    className="text-primary"
                  />
                  <Label htmlFor="role-driver" className="text-slate-700">
                    Fahrer
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="passenger"
                    id="role-passenger"
                    className="text-primary"
                  />
                  <Label htmlFor="role-passenger" className="text-slate-700">
                    Mitfahrer/Beifahrer
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="pedestrian"
                    id="role-pedestrian"
                    className="text-primary"
                  />
                  <Label htmlFor="role-pedestrian" className="text-slate-700">
                    Fußgänger/Radfahrer
                  </Label>
                </div>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="opponentVehicle"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Fahrzeug des Unfallgegners
            </FormLabel>
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
            >
              <FormControl>
                <SelectTrigger className="w-full rounded-md shadow-sm py-2 px-3 bg-white">
                  <SelectValue placeholder="Bitte auswählen" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="car">PKW</SelectItem>
                <SelectItem value="truck">LKW/Transporter</SelectItem>
                <SelectItem value="motorcycle">Motorrad</SelectItem>
                <SelectItem value="bicycle">Fahrrad</SelectItem>
                <SelectItem value="other">Sonstiges</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="vehicleCount"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel className="text-sm font-medium text-slate-700">
              Anzahl der beteiligten Fahrzeuge
            </FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                defaultValue={field.value}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="2"
                    id="vehicles-2"
                    className="text-primary"
                  />
                  <Label htmlFor="vehicles-2" className="text-slate-700">
                    2 Fahrzeuge
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="more"
                    id="vehicles-more"
                    className="text-primary"
                  />
                  <Label htmlFor="vehicles-more" className="text-slate-700">
                    Mehr als 2 Fahrzeuge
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
