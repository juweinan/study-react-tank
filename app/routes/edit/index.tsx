import { Collapse, Form, Button, Space, Card, Spin } from 'antd';
import { useNavigate } from 'react-router';

import { PAGE_TITLE_WITH_TYPE } from './model';
import type { TankFormValues } from './model';
import { TankForm } from './components/TankForm';
import { TankDetail } from './components/TankDetail';
import { TankWorkStepTable } from './components/TankWorkStepTable';
import { useEditPage } from './hooks/pageHook';

export function meta() {
  return [{ title: '储罐作业' }];
}

export default function EditPage() {
  const navigate = useNavigate();
  const { pageType, loading, detailLoading, detailData, extraFormData, formOptions, formRef, setExtraFormData, onSubmit } =
    useEditPage();
  // 详情页不依赖选项数据；编辑/新增模式需等选项加载完再交互
  const pageLoading = detailLoading || (pageType !== 'detail' && formOptions.loading);

  const collapseProps = [
    {
      key: 'baseInfo',
      label: '项目基本信息',
      children:
        pageType === 'detail' ? (
          <TankDetail extraFormData={detailData} />
        ) : (
          <TankForm formOptions={formOptions} formRef={formRef} setExtraFormData={setExtraFormData} />
        ),
    },
    {
      key: 'workflow',
      label: '作业流程',
      children: (
        <TankWorkStepTable
          isReadonly={pageType === 'detail'}
          checkList={formOptions.checkList}
          extraFormData={extraFormData}
          setExtraFormData={setExtraFormData}
        />
      ),
    },
  ];

  return (
    <div className='w-full h-full bg-[#f8f8f8] p-2'>
      <Card
        className='w-full h-full'
        styles={{ body: { width: '100%', height: '100%' } }}
        title={PAGE_TITLE_WITH_TYPE[pageType as keyof typeof PAGE_TITLE_WITH_TYPE] || ''}
        extra={
          <div className='w-full flex justify-between'>
            <Space>
              <Button onClick={() => navigate(-1)}>返回</Button>
              {pageType !== 'detail' && (
                <>
                  <Button type='primary' loading={loading} disabled={pageLoading} onClick={() => onSubmit()}>
                    保存预约
                  </Button>
                  <Button type='primary' loading={loading} disabled={pageLoading} onClick={() => onSubmit(true)}>
                    提交预约
                  </Button>
                </>
              )}
            </Space>
          </div>
        }
      >
        <Spin spinning={pageLoading}>
          <Form<TankFormValues> ref={formRef} labelCol={{ flex: '140px' }} wrapperCol={{ flex: 1 }}>
            <Collapse ghost items={collapseProps} defaultActiveKey={['baseInfo', 'workflow']} />
          </Form>
        </Spin>
      </Card>
    </div>
  );
}
