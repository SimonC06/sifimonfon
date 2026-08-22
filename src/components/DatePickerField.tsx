import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

import { DayCell, WeekHeader } from '@/components/ui';
import { useThemeColors } from '@/theme';
import { addDays, fullDateLabel, isSameDay, monthGridDays, monthLabel, toDateKey } from '@/lib/date';

function monthKey(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

/** Navigation jour par jour + tap sur la date pour ouvrir un mini-calendrier mensuel.
 *  `minDate`, si fourni, empêche de reculer avant ce jour (chevron jour, chevron mois, cases du calendrier). */
export function DatePickerField({
  date, onChange, minDate,
}: { date: Date; onChange: (date: Date) => void; minDate?: Date }) {
  const c = useThemeColors();
  const [open, setOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(date.getFullYear(), date.getMonth(), 1));

  const days = useMemo(() => monthGridDays(visibleMonth), [visibleMonth]);
  const today = new Date();
  const isToday = isSameDay(date, today);
  const minDateKey = minDate ? toDateKey(minDate) : null;

  const canGoToPreviousDay = !minDateKey || toDateKey(addDays(date, -1)) >= minDateKey;
  const canGoToPreviousMonth = !minDate || monthKey(visibleMonth) > monthKey(minDate);

  function openPicker() {
    setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    setOpen((o) => !o);
  }

  function pickDay(day: Date) {
    onChange(day);
    setOpen(false);
  }

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Pressable
          onPress={() => onChange(addDays(date, -1))}
          disabled={!canGoToPreviousDay}
          hitSlop={8}
          className={!canGoToPreviousDay ? 'opacity-30' : undefined}>
          <ChevronLeft size={22} color={c.muted} />
        </Pressable>
        <Pressable onPress={openPicker} hitSlop={8} className="flex-1 items-center">
          <Text className="font-semi text-body text-text dark:text-text-dark">
            {isToday ? "Aujourd'hui" : fullDateLabel(date)}
          </Text>
          {!isToday ? (
            <Text className="font-medium text-caption text-accent dark:text-accent-dark mt-0.5">
              {open ? 'Fermer' : 'Choisir une date'}
            </Text>
          ) : null}
        </Pressable>
        <Pressable onPress={() => onChange(addDays(date, 1))} hitSlop={8}>
          <ChevronRight size={22} color={c.muted} />
        </Pressable>
      </View>

      {open ? (
        <View className="rounded-field border border-border dark:border-border-dark bg-bg dark:bg-bg-dark p-3 gap-2">
          <View className="flex-row items-center justify-between px-1">
            <Pressable
              onPress={() => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
              disabled={!canGoToPreviousMonth}
              hitSlop={8}
              className={!canGoToPreviousMonth ? 'opacity-30' : undefined}>
              <ChevronLeft size={18} color={c.muted} />
            </Pressable>
            <Text className="font-medium text-small text-muted dark:text-muted-dark">{monthLabel(visibleMonth)}</Text>
            <Pressable onPress={() => setVisibleMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))} hitSlop={8}>
              <ChevronRight size={18} color={c.muted} />
            </Pressable>
          </View>

          <WeekHeader />
          <View className="flex-row flex-wrap">
            {days.map((day) => {
              const dateKey = toDateKey(day);
              const beforeMin = !!minDateKey && dateKey < minDateKey;
              return (
                <View key={dateKey} style={{ width: `${100 / 7}%` }} className="items-center py-0.5">
                  <DayCell
                    day={day.getDate()}
                    selected={isSameDay(day, date)}
                    today={isSameDay(day, today)}
                    muted={day.getMonth() !== visibleMonth.getMonth() || beforeMin}
                    onPress={beforeMin ? undefined : () => pickDay(day)}
                  />
                </View>
              );
            })}
          </View>

          {!isToday ? (
            <Pressable onPress={() => pickDay(today)} hitSlop={8} className="self-center mt-1">
              <Text className="font-medium text-small text-accent dark:text-accent-dark">Revenir à aujourd&apos;hui</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
