export const useFormat = () => {
  const simple = (
    date: Date,
    type: 'default' | 'resume' | 'iso' = 'default',
  ): string => {
    if (type === 'iso') {
      return date.toISOString()
    }

    const pad = (n: number) => String(n).padStart(2, '0')

    // getMonth() is 0-based and getDay() is the weekday: the old output was
    // one month behind with the weekday as the day (2024-06-15 → "2024-5-6")
    return type === 'default'
      ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
          date.getDate(),
        )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
          date.getSeconds(),
        )}`
      : `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  const actually = (type: 'default' | 'resume' | 'iso' = 'default'): string => {
    return simple(new Date(), type)
  }

  const lastTime = (updatedAt: string) => {
    const newDate = updatedAt ?? actually()

    return newDate
  }

  return { simple, actually, lastTime }
}
