import javax.swing.*;
import javax.swing.border.EmptyBorder;
import java.awt.*;
import java.awt.event.*;
import java.awt.image.BufferedImage;
import java.io.File;
import java.io.IOException;
import javax.imageio.ImageIO;

/**
 * 图形界面配套实验。JDK 8 及以上可用，无外部依赖。
 * 控件由窗口长期持有。取消对话框不会覆盖已有记录。
 * 在副本里练习时，可依次改动布局、绘图和姓名确认逻辑。
 */
public final class ClassroomSwing extends JFrame {
    private static final Color INK = new Color(25, 46, 82);
    private static final Color ACCENT = new Color(49, 86, 203);
    private static final Color PAPER = new Color(243, 247, 253);
    private final JLabel status = label("就绪", 14, false);
    private final JLabel owner = label("未登记", 17, true);
    private final JLabel counter = label("已移动 0 次", 13, false);
    private final JLabel coordinates = label("", 15, true);
    private final JLabel action = label("", 13, false);
    private final Board board = new Board();
    private final JButton right = button("向右");
    private int moves = 0;

    private static JLabel label(String text, int size, boolean bold) {
        JLabel item = new JLabel(text);
        item.setFont(new Font("Microsoft YaHei UI", bold ? Font.BOLD : Font.PLAIN, size));
        item.setForeground(INK);
        return item;
    }

    private static JButton button(String text) {
        JButton b = new JButton(text);
        b.setFont(new Font("Microsoft YaHei UI", Font.PLAIN, 14));
        b.setForeground(INK);
        b.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(195, 208, 233)),
                new EmptyBorder(8, 14, 8, 14)));
        b.setContentAreaFilled(false);
        b.setOpaque(true);
        b.setBackground(new Color(239, 244, 255));
        b.setRolloverEnabled(true);
        b.addChangeListener(e -> {
            ButtonModel m = b.getModel();
            b.setBackground(m.isPressed() ? new Color(187, 205, 255) :
                    m.isRollover() ? new Color(217, 229, 255) : new Color(239, 244, 255));
        });
        return b;
    }

    // 不在 paintComponent 中改变 x 和 y。重绘多少次，都应得到同一幅图。
    private static final class Board extends JPanel {
        private int x = 20, y = 50;
        private static final int W = 80, H = 45;
        Board() {
            setBackground(Color.WHITE);
            setPreferredSize(new Dimension(408, 268));
        }
        boolean moveBy(int dx, int dy) {
            int nextX = x + dx, nextY = y + dy;
            // 有效区固定为 360 × 240。步长为 10。
            if (nextX < 0 || nextX + W > 360 || nextY < 0 || nextY + H > 240) return false;
            x = nextX;
            y = nextY;
            repaint();
            return true;
        }
        void reset() {
            x = 20;
            y = 50;
            repaint();
        }

        @Override
        protected void paintComponent(Graphics g) {
            super.paintComponent(g);
            Graphics2D p = (Graphics2D) g.create();
            try {
                int left = (getWidth() - 360) / 2;
                int top = (getHeight() - 240) / 2;
                p.translate(left, top);
                p.setColor(new Color(250, 252, 255));
                p.fillRect(0, 0, 360, 240);
                p.setColor(new Color(226, 234, 247));
                for (int i = 0; i <= 360; i += 10) p.drawLine(i, 0, i, 240);
                for (int j = 0; j <= 240; j += 10) p.drawLine(0, j, 360, j);
                p.setColor(new Color(159, 178, 212));
                p.drawRect(0, 0, 360, 240);
                p.setColor(new Color(255, 192, 96));
                p.fillRect(x, y, W, H);
                p.setColor(new Color(175, 92, 22));
                p.drawRect(x, y, W - 1, H - 1);
                p.setColor(ACCENT);
                p.fillOval(x - 4, y - 4, 9, 9);
            } finally {
                p.dispose();
            }
        }
    }

    // 将用户的明确选择与更新状态分开，便于独立测试取消、空白和确认。
    private void applyName(String text, int result) {
        if (text == null) {
            status.setText("已取消输入，原姓名保留。");
        } else if (text.trim().isEmpty()) {
            status.setText("姓名为空，原姓名保留。");
        } else if (result == JOptionPane.YES_OPTION) {
            owner.setText(text.trim());
            status.setText("已更新显示姓名，仅在本次练习中使用。");
        } else {
            status.setText("没有确认修改，原姓名保留。");
        }
    }
    private void rename() {
        String text = JOptionPane.showInputDialog(this, "请输入练习用的称呼", "修改姓名",
                JOptionPane.QUESTION_MESSAGE);
        if (text == null || text.trim().isEmpty()) {
            applyName(text, JOptionPane.CANCEL_OPTION);
            return;
        }
        if (text.trim().length() > 14 || text.trim().startsWith("<")) {
            JOptionPane.showMessageDialog(this, "请使用不超过 14 个字符的普通称呼。", "检查输入",
                    JOptionPane.WARNING_MESSAGE);
            return;
        }
        int answer = JOptionPane.showConfirmDialog(this, "将姓名改成“" + text.trim() + "”吗？",
                "确认修改", JOptionPane.YES_NO_CANCEL_OPTION);
        applyName(text, answer);
    }

    private void update(String event) {
        coordinates.setText("左上角  (" + board.x + ", " + board.y + ")");
        action.setText("g.fillRect(" + board.x + ", " + board.y + ", 80, 45);");
        counter.setText("已移动 " + moves + " 次");
        status.setText(event);
    }
    private void moveBlock(int dx, int dy) {
        if (board.moveBy(dx, dy)) {
            moves++;
            update("位置已更新。点击一次只移动一格，重绘不会额外移动。");
        } else {
            update("已经到达边缘，位置保持不变。");
        }
    }
    private void restart() {
        board.reset();
        moves = 0;
        update("图形已复位，姓名保留。");
    }

    private void directions() {
        JDialog tip = new JDialog(this, "观察任务", true);
        tip.setDefaultCloseOperation(WindowConstants.DISPOSE_ON_CLOSE);
        JPanel body = new JPanel(new BorderLayout(8, 16));
        body.setBorder(new EmptyBorder(22, 24, 18, 24));
        body.add(label("<html>1. 点击向下，核对纵坐标有没有增加 10。<br><br>"
                + "2. 连续向左移动到边缘，再点击一次，核对次数。<br><br>"
                + "3. 修改姓名后再次打开输入框，取消并检查原状态。</html>", 15, false));
        JButton close = button("返回画布");
        close.addActionListener(e -> tip.dispose());
        body.add(close, BorderLayout.SOUTH);
        tip.setContentPane(body);
        tip.getRootPane().setDefaultButton(close);
        tip.pack();
        tip.setLocationRelativeTo(this);
        tip.setVisible(true);
    }

    private ClassroomSwing() {
        super("Java 研习室 · Swing 交互实验");
        setDefaultCloseOperation(WindowConstants.DISPOSE_ON_CLOSE);
        JMenuBar bar = new JMenuBar();
        bar.setBackground(Color.WHITE);
        bar.setBorder(new EmptyBorder(3, 11, 3, 11));
        JMenu session = new JMenu("实验");
        JMenuItem reset = new JMenuItem("复位图形");
        reset.addActionListener(e -> restart());
        JMenuItem exit = new JMenuItem("关闭窗口");
        exit.addActionListener(e -> dispose());
        session.add(reset);
        session.addSeparator();
        session.add(exit);
        JMenu help = new JMenu("帮助");
        JMenuItem guide = new JMenuItem("观察任务");
        guide.addActionListener(e -> directions());
        help.add(guide);
        bar.add(session);
        bar.add(help);
        setJMenuBar(bar);

        JPanel main = new JPanel(new BorderLayout(18, 18));
        main.setBackground(PAPER);
        main.setBorder(new EmptyBorder(22, 24, 18, 24));
        JPanel header = new JPanel(new BorderLayout());
        header.setOpaque(false);
        header.add(label("矩形位置与事件响应", 23, true), BorderLayout.WEST);
        JButton learn = button("观察任务");
        learn.addActionListener(e -> directions());
        header.add(learn, BorderLayout.EAST);
        main.add(header, BorderLayout.NORTH);
        JPanel drawing = new JPanel(new BorderLayout());
        drawing.setBackground(Color.WHITE);
        drawing.setBorder(new EmptyBorder(14, 16, 14, 16));
        drawing.add(label("坐标原点在左上角　·　每格 10 个单位", 14, false), BorderLayout.NORTH);
        drawing.add(board, BorderLayout.CENTER);
        action.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 15));
        action.setForeground(ACCENT);
        drawing.add(action, BorderLayout.SOUTH);
        main.add(drawing, BorderLayout.CENTER);

        JPanel side = new JPanel(new GridLayout(0, 1, 0, 6));
        side.setPreferredSize(new Dimension(246, 360));
        side.setBackground(Color.WHITE);
        side.setBorder(new EmptyBorder(12, 16, 14, 16));
        JPanel person = new JPanel(new BorderLayout(8, 0));
        person.setOpaque(false);
        person.add(owner, BorderLayout.CENTER);
        JButton change = button("改名");
        change.addActionListener(e -> rename());
        person.add(change, BorderLayout.EAST);
        side.add(person);
        side.add(coordinates);
        side.add(counter);
        JPanel one = new JPanel(new GridLayout(1, 2, 9, 0));
        JPanel two = new JPanel(new GridLayout(1, 2, 9, 0));
        one.setOpaque(false);
        two.setOpaque(false);
        JButton left = button("向左"), up = button("向上"), down = button("向下");
        left.addActionListener(e -> moveBlock(-10, 0));
        right.addActionListener(e -> moveBlock(10, 0));
        up.addActionListener(e -> moveBlock(0, -10));
        down.addActionListener(e -> moveBlock(0, 10));
        one.add(left);
        one.add(right);
        two.add(up);
        two.add(down);
        side.add(one);
        side.add(two);
        JButton clear = button("复位图形");
        clear.addActionListener(e -> restart());
        side.add(clear);
        main.add(side, BorderLayout.EAST);
        status.setForeground(new Color(50, 73, 111));
        main.add(status, BorderLayout.SOUTH);
        setContentPane(main);
        update("试着移动矩形，再核对左下角的 Java 调用。");
        pack();
        setMinimumSize(getSize());
        setLocationRelativeTo(null);
    }

    private void check(boolean snapshot) {
        try {
            if (!SwingUtilities.isEventDispatchThread()) throw new AssertionError("EDT");
            right.doClick(0);
            if (moves != 1 || board.x != 30 || board.y != 50) throw new AssertionError("position");
            for (int i = 0; i < 4; i++) moveBlock(-10, 0);
            if (moves != 4 || board.x != 0) throw new AssertionError("bounds");
            applyName(" Lin ", JOptionPane.YES_OPTION);
            applyName(null, JOptionPane.CANCEL_OPTION);
            applyName("Bo", JOptionPane.CLOSED_OPTION);
            applyName("  ", JOptionPane.YES_OPTION);
            restart();
            if (!owner.getText().equals("Lin") || board.x != 20 || moves != 0) throw new AssertionError("state");
            if (snapshot) {
                getRootPane().validate();
                BufferedImage picture = new BufferedImage(getRootPane().getWidth(), getRootPane().getHeight(), BufferedImage.TYPE_INT_RGB);
                Graphics g = picture.getGraphics();
                try { getRootPane().printAll(g); } finally { g.dispose(); }
                try { ImageIO.write(picture, "png", new File("window-check.png")); }
                catch (IOException e) { throw new IllegalStateException(e); }
            }
            System.out.println("PASS Swing EDT, button, position, boundary, cancel, confirmation and reset");
        } finally {
            dispose();
        }
    }

    public static void main(String[] args) throws Exception {
        UIManager.put("Menu.font", new Font("Microsoft YaHei UI", Font.PLAIN, 14));
        UIManager.put("MenuItem.font", new Font("Microsoft YaHei UI", Font.PLAIN, 14));
        if (args.length == 1 && ("--check".equals(args[0]) || "--snapshot".equals(args[0]))) {
            SwingUtilities.invokeAndWait(() -> new ClassroomSwing().check("--snapshot".equals(args[0])));
            return;
        }
        SwingUtilities.invokeLater(new Runnable() {
            @Override
            public void run() { new ClassroomSwing().setVisible(true); }
        });
    }
}
