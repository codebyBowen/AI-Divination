/**
 * 生辰输入页面
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors, Spacing, Typography, BorderRadius, Shadows } from '../src/constants/theme';
import { useBaziStore } from '../src/store';
import { getShiChenList } from '../src/services/bazi';
import type { Gender, CalendarType } from '../src/types/bazi';

type PickerType = 'year' | 'month' | 'day' | 'hour' | null;

export default function InputScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { setBirthInfo, calculateChart } = useBaziStore();

  // 表单状态
  const [gender, setGender] = useState<Gender>('female');
  const [calendarType, setCalendarType] = useState<CalendarType>('solar');
  const [isLeapMonth, setIsLeapMonth] = useState(false);
  const [year, setYear] = useState(1990);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(12);
  const [unknownTime, setUnknownTime] = useState(false);

  // 选择器状态
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerType, setPickerType] = useState<PickerType>(null);

  // 年份列表 (1920-2030)
  const years = useMemo(() => {
    const list = [];
    for (let y = 2030; y >= 1920; y--) {
      list.push({ label: `${y}年`, value: y });
    }
    return list;
  }, []);

  // 月份列表
  const months = useMemo(() => {
    const list = [];
    for (let m = 1; m <= 12; m++) {
      list.push({ label: `${m}月`, value: m });
    }
    return list;
  }, []);

  // 日期列表
  const days = useMemo(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    const list = [];
    for (let d = 1; d <= (calendarType === 'lunar' ? 30 : daysInMonth); d++) {
      list.push({ label: `${d}日`, value: d });
    }
    return list;
  }, [year, month, calendarType]);

  // 时辰列表
  const shiChenList = useMemo(() => getShiChenList(), []);

  const openPicker = (type: PickerType) => {
    setPickerType(type);
    setPickerVisible(true);
  };

  const getPickerData = () => {
    switch (pickerType) {
      case 'year':
        return years;
      case 'month':
        return months;
      case 'day':
        return days;
      case 'hour':
        return shiChenList.map((s) => ({ label: `${s.label} (${s.range})`, value: s.value }));
      default:
        return [];
    }
  };

  const getCurrentValue = () => {
    switch (pickerType) {
      case 'year':
        return year;
      case 'month':
        return month;
      case 'day':
        return day;
      case 'hour':
        return hour;
      default:
        return 0;
    }
  };

  const handlePickerSelect = (value: number) => {
    switch (pickerType) {
      case 'year':
        setYear(value);
        break;
      case 'month':
        setMonth(value);
        break;
      case 'day':
        setDay(value);
        break;
      case 'hour':
        setHour(value);
        break;
    }
    setPickerVisible(false);
  };

  const getDisplayText = (type: PickerType): string => {
    switch (type) {
      case 'year':
        return `${year}年`;
      case 'month':
        return `${month}月`;
      case 'day':
        return `${day}日`;
      case 'hour':
        if (unknownTime) return t('input.unknownTime');
        const shi = shiChenList.find((s) => s.value === hour);
        return shi ? shi.label : `${hour}:00`;
      default:
        return '';
    }
  };

  const handleCalculate = () => {
    const finalHour = unknownTime ? 12 : hour;

    setBirthInfo({
      year,
      month,
      day,
      hour: finalHour,
      minute: 0,
      gender,
      calendarType,
      isLeapMonth: calendarType === 'lunar' ? isLeapMonth : undefined,
    });

    calculateChart();
    router.push('/result');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* 性别选择 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('input.genderLabel')}</Text>
          <View style={styles.genderButtons}>
            <TouchableOpacity
              style={[styles.genderButton, gender === 'female' && styles.genderButtonActive]}
              onPress={() => setGender('female')}
            >
              <Text style={[styles.genderButtonText, gender === 'female' && styles.genderButtonTextActive]}>
                {t('input.female')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.genderButton, gender === 'male' && styles.genderButtonActive]}
              onPress={() => setGender('male')}
            >
              <Text style={[styles.genderButtonText, gender === 'male' && styles.genderButtonTextActive]}>
                {t('input.male')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 历法选择 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('input.calendarType')}</Text>
          <View style={styles.genderButtons}>
            <TouchableOpacity
              style={[styles.genderButton, calendarType === 'solar' && styles.genderButtonActive]}
              onPress={() => setCalendarType('solar')}
            >
              <Text style={[styles.genderButtonText, calendarType === 'solar' && styles.genderButtonTextActive]}>
                {t('input.solar')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.genderButton, calendarType === 'lunar' && styles.genderButtonActive]}
              onPress={() => setCalendarType('lunar')}
            >
              <Text style={[styles.genderButtonText, calendarType === 'lunar' && styles.genderButtonTextActive]}>
                {t('input.lunar')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 闰月开关 */}
          {calendarType === 'lunar' && (
            <View style={styles.leapMonthRow}>
              <Text style={styles.leapMonthText}>{t('input.leapMonth')}</Text>
              <Switch
                value={isLeapMonth}
                onValueChange={setIsLeapMonth}
                trackColor={{ false: Colors.border, true: Colors.primaryLight }}
                thumbColor={isLeapMonth ? Colors.primary : Colors.surface}
              />
            </View>
          )}
        </View>

        {/* 出生日期 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('input.birthDate')}</Text>
          <View style={styles.dateRow}>
            <TouchableOpacity style={styles.dateButton} onPress={() => openPicker('year')}>
              <Text style={styles.dateButtonText}>{getDisplayText('year')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dateButton} onPress={() => openPicker('month')}>
              <Text style={styles.dateButtonText}>{getDisplayText('month')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dateButton} onPress={() => openPicker('day')}>
              <Text style={styles.dateButtonText}>{getDisplayText('day')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 出生时辰 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('input.birthTime')}</Text>
          <TouchableOpacity
            style={[styles.timeButton, unknownTime && styles.timeButtonDisabled]}
            onPress={() => !unknownTime && openPicker('hour')}
          >
            <Text style={[styles.timeButtonText, unknownTime && styles.timeButtonTextDisabled]}>
              {getDisplayText('hour')}
            </Text>
          </TouchableOpacity>

          <View style={styles.unknownTimeRow}>
            <TouchableOpacity
              style={styles.unknownTimeCheck}
              onPress={() => setUnknownTime(!unknownTime)}
            >
              <View style={[styles.checkbox, unknownTime && styles.checkboxChecked]}>
                {unknownTime && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.unknownTimeText}>{t('input.unknownTime')}</Text>
            </TouchableOpacity>
            {unknownTime && (
              <Text style={styles.unknownTimeHint}>{t('input.unknownTimeHint')}</Text>
            )}
          </View>
        </View>

        {/* 开始计算按钮 */}
        <TouchableOpacity style={styles.calculateButton} onPress={handleCalculate}>
          <Text style={styles.calculateButtonText}>{t('input.calculate')}</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* 选择器弹窗 */}
      <Modal visible={pickerVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHeader}>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Text style={styles.pickerCancel}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <Text style={styles.pickerTitle}>
                {pickerType === 'year' && t('input.selectYear')}
                {pickerType === 'month' && t('input.selectMonth')}
                {pickerType === 'day' && t('input.selectDay')}
                {pickerType === 'hour' && t('input.selectHour')}
              </Text>
              <View style={{ width: 50 }} />
            </View>
            <FlatList
              data={getPickerData()}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.pickerItem,
                    item.value === getCurrentValue() && styles.pickerItemActive,
                  ]}
                  onPress={() => handlePickerSelect(item.value)}
                >
                  <Text
                    style={[
                      styles.pickerItemText,
                      item.value === getCurrentValue() && styles.pickerItemTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
              initialScrollIndex={Math.max(
                0,
                getPickerData().findIndex((item) => item.value === getCurrentValue())
              )}
              getItemLayout={(_, index) => ({
                length: 50,
                offset: 50 * index,
                index,
              })}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  genderButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  genderButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  genderButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight + '20',
  },
  genderButtonText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  genderButtonTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.semibold,
  },
  leapMonthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  leapMonthText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
  dateRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  dateButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateButtonText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },
  timeButton: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  timeButtonDisabled: {
    backgroundColor: Colors.border + '50',
  },
  timeButtonText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
  },
  timeButtonTextDisabled: {
    color: Colors.textLight,
  },
  unknownTimeRow: {
    marginTop: Spacing.md,
  },
  unknownTimeCheck: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.border,
    marginRight: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  checkmark: {
    color: Colors.textOnPrimary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  unknownTimeText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  unknownTimeHint: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textLight,
    marginTop: Spacing.xs,
    marginLeft: 28,
  },
  calculateButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginTop: Spacing.lg,
    ...Shadows.md,
  },
  calculateButtonText: {
    color: Colors.textOnPrimary,
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  pickerContainer: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '60%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  pickerCancel: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary,
  },
  pickerTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.textPrimary,
  },
  pickerItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    height: 50,
    justifyContent: 'center',
  },
  pickerItemActive: {
    backgroundColor: Colors.primaryLight + '20',
  },
  pickerItemText: {
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  pickerItemTextActive: {
    color: Colors.primary,
    fontWeight: Typography.fontWeight.semibold,
  },
});
