import { useState, useRef, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router';
import { App } from 'antd';
import type { FormInstance } from 'antd';
import dayjs from 'dayjs';
import { useImmer } from 'use-immer';

import { useAuthStore } from '~/stores';
import { createTankProject, getTankAgainDetail, getTankDetail, submitTankProject } from '~/api';
import type { TankWorkDto } from '@/api/types';
import { useLoadFormOption } from './loadOptionHook';
import { FORM_FIELD_NAMES, PAGE_TITLE_WITH_TYPE, type EditPageType } from '../model';

export function useEditPage() {
  const formRef = useRef<FormInstance>(null);

  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') || undefined;
  const pageType = (searchParams.get('pageType') as EditPageType) || 'create';
  document.title = PAGE_TITLE_WITH_TYPE[pageType];

  const [extraFormData, setExtraFormData] = useImmer<Partial<TankWorkDto>>({});
  const formOptions = useLoadFormOption();

  const { userInfo } = useAuthStore();
  const { message } = App.useApp();
  const navigate = useNavigate();

  useEffect(() => {
    // 初始化 form 表单的值
    formRef.current?.setFieldsValue({
      applyUnit: userInfo?.mainDeptId,
      applicantName: userInfo?.sysUser?.name,
    });
    setExtraFormData((draft) => {
      draft.id = id;
      draft.applicant = userInfo?.sysUser?.userId;
    });
    getTankDetailData(id, pageType);
  }, [id, pageType]);

  const getTankDetailData = async (id?: string, pageType?: string) => {
    if (!id) return;
    setDetailLoading(true);
    try {
      let detailData: Partial<TankWorkDto> = {};
      if (pageType === 'reapply') {
        const result = await getTankAgainDetail(id);
        result.data.workStepList?.forEach((stepItem) => {
          stepItem.checklistId = undefined;
          stepItem.checklistName = undefined;
          stepItem.ticketTypes = [];
          stepItem.ticketTypesName = [];
          stepItem.workTrainList = [];
          // 因为再次预约时要清除部分字段，所以这些字段是可编辑的
          stepItem.isEditable = true;
        });
        result.data.cbsWorkTrainList = [];
        detailData = result.data;
      } else {
        const result = await getTankDetail(id);
        detailData = result.data;
      }
      setExtraFormData(detailData);
      const initFormData: Partial<Record<keyof TankWorkDto, unknown>> = {};
      FORM_FIELD_NAMES.forEach((field) => {
        initFormData[field] = detailData[field];
      });
      // DatePicker 的值必须是 dayjs 对象；空值传 undefined，避免 dayjs(undefined) 变成当前时间
      initFormData.preStartTime = detailData.preStartTime ? dayjs(detailData.preStartTime) : undefined;
      initFormData.preEndTime = detailData.preEndTime ? dayjs(detailData.preEndTime) : undefined;
      formRef.current?.setFieldsValue(initFormData);
    } catch {
      // 请求错误已由请求层统一提示
    } finally {
      setDetailLoading(false);
    }
  };

  /**
   * 保存/提交
   * @param isSubmit
   */
  const onSubmit = async (isSubmit = false) => {
    const form = formRef.current;
    if (!form) return;
    try {
      setLoading(true);
      await form.validateFields();
      const formValues = form.getFieldsValue(true);
      const payload = {
        ...extraFormData,
        ...formValues,
        workStepList: extraFormData.workStepList?.map((item, sort) => ({
          ...item,
          sort,
        })),
        preStartTime: dayjs(formValues.preStartTime).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
        preEndTime: dayjs(formValues.preEndTime).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
      };
      const requestApi = isSubmit ? submitTankProject : createTankProject;
      await requestApi(payload);
      message.success('操作成功');
      // 直接打开编辑页时没有上一页，回到列表页
      if ((window.history.state?.idx ?? 0) > 0) {
        navigate(-1);
      } else {
        navigate('/list');
      }
    } catch {
      // 表单校验错误由 Form 展示，请求错误已由请求层统一提示
    } finally {
      setLoading(false);
    }
  };

  return {
    pageType,
    loading,
    detailLoading,
    extraFormData,
    formOptions,
    formRef,
    setExtraFormData,
    onSubmit,
  };
}
