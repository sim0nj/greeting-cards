# 支付系统集成方案

## 概述

本文档描述了贺卡生成项目的支付系统集成方案，包括订阅管理、支付处理和账单管理。

---

## 1. 支付服务选择

### 1.1 推荐方案：Stripe

**优势：**
- 全球化支持
- 强大的订阅管理功能
- 完善的 Webhook 支持
- 优秀的开发者体验
- 详细的文档和 SDK

**适用场景：**
- 国际市场
- 需要复杂订阅逻辑
- 高安全性要求

### 1.2 替代方案

**国内市场：支付宝/微信支付**
- 适合中国用户
- 集成简单
- 费率较低

**其他选项：**
- PayPal（国际市场）
- Square（美国市场）
- Braintree（全球化）

---

## 2. 订阅计划设计

### 2.1 计划层级

```typescript
export enum SubscriptionTier {
  FREE = 'free',
  BASIC = 'basic',
  PREMIUM = 'premium',
  ENTERPRISE = 'enterprise'
}

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  price: number;
  currency: string;
  interval: 'month' | 'year';
  features: string[];
  limits: {
    cardsPerMonth: number;
    templates: number;
    customStyles: boolean;
    watermark: boolean;
    priority: boolean;
  };
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: SubscriptionTier.FREE,
    name: 'Free',
    price: 0,
    currency: 'USD',
    interval: 'month',
    features: [
      '5 cards per month',
      'Basic templates',
      'Standard quality',
      'With watermark'
    ],
    limits: {
      cardsPerMonth: 5,
      templates: 10,
      customStyles: false,
      watermark: true,
      priority: false
    }
  },
  {
    id: SubscriptionTier.BASIC,
    name: 'Basic',
    price: 9.99,
    currency: 'USD',
    interval: 'month',
    features: [
      '50 cards per month',
      'All templates',
      'High quality',
      'No watermark',
      'Email support'
    ],
    limits: {
      cardsPerMonth: 50,
      templates: -1,
      customStyles: true,
      watermark: false,
      priority: false
    }
  },
  {
    id: SubscriptionTier.PREMIUM,
    name: 'Premium',
    price: 19.99,
    currency: 'USD',
    interval: 'month',
    features: [
      'Unlimited cards',
      'All templates',
      'Highest quality',
      'No watermark',
      'Priority support',
      'Advanced customization'
    ],
    limits: {
      cardsPerMonth: -1,
      templates: -1,
      customStyles: true,
      watermark: false,
      priority: true
    }
  },
  {
    id: SubscriptionTier.ENTERPRISE,
    name: 'Enterprise',
    price: 99.99,
    currency: 'USD',
    interval: 'month',
    features: [
      'Everything in Premium',
      'API access',
      'Custom branding',
      'Dedicated support',
      'SLA guarantee',
      'Team collaboration'
    ],
    limits: {
      cardsPerMonth: -1,
      templates: -1,
      customStyles: true,
      watermark: false,
      priority: true
    }
  }
];
```

---

## 3. Stripe 集成实现

### 3.1 安装依赖

```bash
npm install stripe @stripe/stripe-js
```

### 3.2 后端实现

```typescript
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
});

// 创建订阅
app.post('/api/subscriptions/create', authMiddleware, async (req, res) => {
  try {
    const { planId, paymentMethodId } = req.body;
    const userId = req.user.id;

    // 1. 创建或获取 Stripe 客户
    let customer = await stripe.customers.list({
      email: req.user.email,
      limit: 1,
    });

    if (!customer.data.length) {
      customer = await stripe.customers.create({
        email: req.user.email,
        name: req.user.name,
        payment_method: paymentMethodId,
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });
    }

    // 2. 创建订阅
    const subscription = await stripe.subscriptions.create({
      customer: customer.data[0].id,
      items: [{ price: getStripePriceId(planId) }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
    });

    // 3. 保存到数据库
    await db.subscriptions.create({
      userId,
      stripeSubscriptionId: subscription.id,
      planId,
      status: subscription.status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    });

    res.json({
      subscriptionId: subscription.id,
      clientSecret: subscription.latest_invoice.payment_intent.client_secret,
    });
  } catch (error) {
    console.error('Subscription creation error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

// Webhook 处理
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.status(400).send('Webhook Error');
  }

  // 处理不同的事件类型
  switch (event.type) {
    case 'invoice.payment_succeeded':
      await handlePaymentSuccess(event.data.object);
      break;
    case 'invoice.payment_failed':
      await handlePaymentFailure(event.data.object);
      break;
    case 'customer.subscription.updated':
      await handleSubscriptionUpdate(event.data.object);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionCancellation(event.data.object);
      break;
  }

  res.json({ received: true });
});

// 取消订阅
app.post('/api/subscriptions/cancel', authMiddleware, async (req, res) => {
  try {
    const subscription = await db.subscriptions.findByUserId(req.user.id);
    
    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    const canceledSubscription = await stripe.subscriptions.update(
      subscription.stripeSubscriptionId,
      { cancel_at_period_end: true }
    );

    await db.subscriptions.update(subscription.id, {
      cancelAtPeriodEnd: true,
    });

    res.json({ 
      message: 'Subscription will be canceled at the end of the billing period',
      cancelAt: new Date(canceledSubscription.current_period_end * 1000)
    });
  } catch (error) {
    console.error('Subscription cancellation error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});
```

### 3.3 前端实现

```typescript
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY!);

const CheckoutForm: React.FC<{ planId: string }> = ({ planId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    if (!stripe || !elements) {
      return;
    }

    try {
      // 1. 创建支付方法
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: elements.getElement(CardElement)!,
      });

      if (error) {
        console.error(error);
        return;
      }

      // 2. 调用后端创建订阅
      const response = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          planId,
          paymentMethodId: paymentMethod.id,
        }),
      });

      const { clientSecret } = await response.json();

      // 3. 确认支付
      const { error: confirmError } = await stripe.confirmCardPayment(clientSecret);
      
      if (confirmError) {
        console.error(confirmError);
      } else {
        // 支付成功
        console.log('Payment successful!');
        // 更新用户状态或跳转
      }
    } catch (error) {
      console.error('Payment error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardElement />
      <button type="submit" disabled={!stripe || loading}>
        {loading ? 'Processing...' : 'Subscribe'}
      </button>
    </form>
  );
};
```

---

## 4. 账单管理

### 4.1 发票生成

```typescript
// 生成发票
const generateInvoice = async (payment: Payment) => {
  const invoice = {
    invoiceNumber: `INV-${Date.now()}`,
    date: new Date(),
    customer: {
      name: payment.user.name,
      email: payment.user.email,
    },
    items: [
      {
        description: `${payment.plan.name} Subscription`,
        quantity: 1,
        unitPrice: payment.plan.price,
        total: payment.plan.price,
      },
    ],
    subtotal: payment.plan.price,
    tax: 0,
    total: payment.plan.price,
  };

  return invoice;
};
```

### 4.2 账单历史

```typescript
app.get('/api/payments/history', authMiddleware, async (req, res) => {
  try {
    const payments = await db.payments.findByUserId(req.user.id);
    const invoices = await Promise.all(
      payments.map(payment => generateInvoice(payment))
    );
    res.json(invoices);
  } catch (error) {
    console.error('Failed to fetch payment history:', error);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});
```

---

## 5. 退款处理

```typescript
app.post('/api/payments/refund', authMiddleware, async (req, res) => {
  try {
    const { paymentIntentId, reason } = req.body;

    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      reason: 'requested_by_customer',
      metadata: { reason },
    });

    await db.refunds.create({
      userId: req.user.id,
      paymentIntentId,
      amount: refund.amount,
      status: refund.status,
      reason,
    });

    res.json({ refundId: refund.id, status: refund.status });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({ error: 'Failed to process refund' });
  }
});
```

---

## 6. 安全措施

### 6.1 PCI 合规

- 使用 Stripe Elements 处理卡片数据
- 不在服务器存储卡片信息
- 使用 HTTPS 加密传输

### 6.2 欺诈防护

```typescript
// 添加欺诈检测
const checkFraudRisk = async (payment: Payment) => {
  const riskFactors = {
    velocityCheck: await checkVelocity(payment.userId),
    geoCheck: await checkGeoLocation(payment.ipAddress),
    amountCheck: payment.amount > 100,
  };

  const riskScore = calculateRiskScore(riskFactors);
  
  if (riskScore > 70) {
    // 高风险，需要人工审核
    await flagForReview(payment, riskScore);
  }
  
  return riskScore;
};
```

---

## 7. 测试策略

### 7.1 测试卡号

```
成功支付: 4242 4242 4242 4242
需要验证: 4000 0025 0000 3155
失败: 4000 0000 0000 9995
```

### 7.2 测试流程

1. 使用测试密钥
2. 模拟不同支付场景
3. 验证 Webhook 处理
4. 测试退款流程

---

## 8. 成本分析

### 8.1 Stripe 费率

- **国内交易**: 2.9% + $0.30
- **国际交易**: 3.9% + $0.30
- **货币转换**: 1%

### 8.2 成本优化

- 使用年度订阅减少交易次数
- 批量处理退款
- 优化 Webhook 处理

---

## 9. 监控和告警

### 9.1 关键指标

- 支付成功率
- 退款率
- 平均交易金额
- 月度经常性收入 (MRR)
- 客户流失率

### 9.2 告警设置

- 支付失败率超过 5%
- 退款率超过 2%
- Webhook 失败

---

## 10. 合规要求

### 10.1 数据保护

- GDPR 合规（欧洲用户）
- CCPA 合规（加州用户）
- 数据加密存储

### 10.2 税务处理

- 自动计算销售税
- 生成税务报告
- 支持多货币

---

## 11. 下一步行动

1. **注册 Stripe 账户**
2. **配置测试环境**
3. **实现基础支付流程**
4. **集成订阅管理**
5. **设置 Webhook**
6. **测试完整流程**
7. **部署到生产环境**

---

**文档版本**: 1.0
**最后更新**: 2026-02-15
