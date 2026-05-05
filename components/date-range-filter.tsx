"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { useAppState } from "@/lib/store"

export function DateRangeFilter() {
    const { dateFilter, setDateFilter } = useAppState()
    const [isOpen, setIsOpen] = useState(false)

    const handleClearFilter = () => {
        setDateFilter(null, null)
        setIsOpen(false)
    }

    const hasFilter = dateFilter.from || dateFilter.to

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "justify-start text-left font-normal bg-card border-border hover:bg-muted",
                        !hasFilter && "text-muted-foreground",
                        hasFilter && "border-primary"
                    )}
                >
                    <Calendar className="mr-2 h-4 w-4" />
                    {hasFilter ? (
                        <>
                            {dateFilter.from ? format(dateFilter.from, "MMM dd") : "Start"} -{" "}
                            {dateFilter.to ? format(dateFilter.to, "MMM dd") : "End"}
                        </>
                    ) : (
                        "Filter by date"
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                <div className="p-4 space-y-4">
                    <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">From Date</label>
                        <CalendarComponent
                            mode="single"
                            selected={dateFilter.from || undefined}
                            onSelect={(date) => setDateFilter(date || null, dateFilter.to)}
                            className="rounded-md border border-border"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">To Date</label>
                        <CalendarComponent
                            mode="single"
                            selected={dateFilter.to || undefined}
                            onSelect={(date) => setDateFilter(dateFilter.from, date || null)}
                            className="rounded-md border border-border"
                            disabled={(date) => (dateFilter.from ? date < dateFilter.from : false)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={handleClearFilter} variant="outline" className="flex-1">
                            Clear
                        </Button>
                        <Button onClick={() => setIsOpen(false)} className="flex-1 bg-primary text-primary-foreground">
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}
